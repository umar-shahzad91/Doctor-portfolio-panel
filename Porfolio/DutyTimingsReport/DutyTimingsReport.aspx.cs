using System;
using System.Configuration;
using System.Data;
using System.Data.SqlClient;
using System.Text;
using System.Web;
using System.Web.UI;

public partial class DutyTimingsReport : Page
{
    // Database connection string for Server: UMAR, Database: BasicDataInfo
    private string ConnStr
    {
        get
        {
            if (ConfigurationManager.ConnectionStrings["BasicDataInfoConnectionString"] != null)
            {
                return ConfigurationManager.ConnectionStrings["BasicDataInfoConnectionString"].ConnectionString;
            }
            return "Server=UMAR;Database=BasicDataInfo;Integrated Security=True;TrustServerCertificate=True;";
        }
    }

    protected void Page_Load(object sender, EventArgs e)
    {
        int? deptId = null;
        int parsedDept;
        if (int.TryParse(Request.QueryString["DeptId"], out parsedDept))
            deptId = parsedDept;

        int? subDeptId = null;
        int parsedSubDept;
        if (int.TryParse(Request.QueryString["SubDeptId"], out parsedSubDept))
            subDeptId = parsedSubDept;

        string reportTitle = Request.QueryString["Title"];
        if (string.IsNullOrWhiteSpace(reportTitle))
            reportTitle = "DUTY TIMINGS – GOLF CLUB ADMINISTRATION STAFF";

        string dateRange = Request.QueryString["DateRange"];
        if (string.IsNullOrWhiteSpace(dateRange))
        {
            string fromDate = Request.QueryString["FromDate"];
            string toDate = Request.QueryString["ToDate"];
            if (!string.IsNullOrWhiteSpace(fromDate) && !string.IsNullOrWhiteSpace(toDate))
                dateRange = "From " + fromDate + " to " + toDate;
            else
                dateRange = "From 21st October to 20th November, 2026";
        }

        DataTable dtData = LoadReportData(deptId, subDeptId);

        string html = BuildReportHtml(reportTitle, dateRange, dtData);

        Response.Clear();
        Response.ContentType = "text/html";
        Response.Write(html);
        Response.End();
    }

    // ── Data Access ─────────────────────────────────────────────────────────

    private DataTable LoadReportData(int? deptId, int? subDeptId)
    {
        DataTable dt = new DataTable();

        using (SqlConnection conn = new SqlConnection(ConnStr))
        {
            // First attempt to call the stored procedure usp_GetDutyTimingsReport
            try
            {
                using (SqlCommand cmd = new SqlCommand("usp_GetDutyTimingsReport", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@DeptId", (object)deptId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SubDeptId", (object)subDeptId ?? DBNull.Value);

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                        return dt;
                    }
                }
            }
            catch (SqlException)
            {
                // Fallback to direct SQL query if stored procedure has not been executed in DB yet
                dt.Clear();
                string sql = @"
                    SELECT 
                        sd.SubDept_Id,
                        UPPER(LTRIM(RTRIM(sd.SubDept_Name))) AS SubDept_Name,
                        ep.EmpID,
                        ISNULL(NULLIF(LTRIM(RTRIM(ep.Emp_No)), ''), CAST(ep.EmpID AS VARCHAR(50))) AS CodeNo,
                        LTRIM(RTRIM(
                            ISNULL(ep.EFName, '') + 
                            CASE WHEN ISNULL(ep.EMName, '') <> '' THEN ' ' + ep.EMName ELSE '' END + 
                            CASE WHEN ISNULL(ep.ELName, '') <> '' THEN ' ' + ep.ELName ELSE '' END
                        )) + 
                        CASE 
                            WHEN ISNULL(ep.Designation_Detail, '') <> '' THEN ' (' + ep.Designation_Detail + ')'
                            ELSE ''
                        END AS FullName,
                        st.Shift_ID,
                        st.Shift,
                        st.Shift_StartTime,
                        st.Shift_Working_Hours,
                        CASE 
                            WHEN st.Shift_StartTime IS NOT NULL AND st.Shift_Working_Hours IS NOT NULL THEN
                                RIGHT('0' + CAST(DATEPART(HOUR, st.Shift_StartTime) AS VARCHAR(2)), 2) + 
                                RIGHT('0' + CAST(DATEPART(MINUTE, st.Shift_StartTime) AS VARCHAR(2)), 2) + 
                                ' to ' + 
                                RIGHT('0' + CAST(DATEPART(HOUR, DATEADD(HOUR, st.Shift_Working_Hours, st.Shift_StartTime)) AS VARCHAR(2)), 2) + 
                                RIGHT('0' + CAST(DATEPART(MINUTE, DATEADD(HOUR, st.Shift_Working_Hours, st.Shift_StartTime)) AS VARCHAR(2)), 2) + 
                                ' Hrs'
                            ELSE ISNULL(st.Shift, '')
                        END AS DutyTimings,
                        wd.Day_ID,
                        wd.Day_Name AS OffDay
                    FROM Employee ep
                    INNER JOIN Week_Day wd ON ep.Day_ID = wd.Day_ID 
                    INNER JOIN Shift st ON ep.Shift_Id = st.Shift_ID
                    INNER JOIN SubDepartment sd ON ep.SubDeptId = sd.SubDept_Id
                    WHERE (@SubDeptId IS NULL OR sd.SubDept_Id = @SubDeptId)
                      AND (@DeptId IS NULL OR sd.Dept_Id = @DeptId)
                    ORDER BY sd.SubDept_Name, ep.EmpID;";

                using (SqlCommand cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@DeptId", (object)deptId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SubDeptId", (object)subDeptId ?? DBNull.Value);

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                        return dt;
                    }
                }
            }
        }
    }

    // ── HTML Builder matching the sample sheet ──────────────────────────────

    private string BuildReportHtml(string title, string dateRange, DataTable dt)
    {
        StringBuilder sb = new StringBuilder();

        sb.Append("<!DOCTYPE html><html><head><meta charset='utf-8'/>");
        sb.Append("<title>" + HttpUtility.HtmlEncode(title) + "</title>");
        sb.Append(GetCss());
        sb.Append("</head><body>");

        // Top interactive toolbar (hidden when printing)
        sb.Append("<div class='toolbar no-print'>");
        sb.Append("<button onclick='window.print()'>🖨️ Print Report</button>");
        sb.Append("<button onclick='window.close()'>Close</button>");
        sb.Append("<span style='color:#9ca3af;font-size:12px;margin-left:auto;'>Tip: You can change dates via URL e.g. ?FromDate=21st October&ToDate=20th November, 2026</span>");
        sb.Append("</div>");

        // Sheet container (A4 portrait)
        sb.Append("<div class='sheet'>");

        // Header Title & Date Range
        sb.Append("<div class='report-header'>");
        sb.Append("<h1 class='report-title'>" + HttpUtility.HtmlEncode(title) + "</h1>");
        sb.Append("<h2 class='report-subtitle'><u>" + HttpUtility.HtmlEncode(dateRange) + "</u></h2>");
        sb.Append("</div>");

        if (dt == null || dt.Rows.Count == 0)
        {
            sb.Append("<div class='empty-message'>No duty timing records found.</div>");
            sb.Append("</div></body></html>");
            return sb.ToString();
        }

        // Group rows by SubDepartment
        string currentSubDept = null;
        bool tableOpen = false;
        int serialNo = 0; // Continuous serial number across entire report

        foreach (DataRow row in dt.Rows)
        {
            string subDeptName = row["SubDept_Name"] != DBNull.Value ? row["SubDept_Name"].ToString().Trim() : "OTHER";

            // If subdepartment changes, start a new section
            if (!string.Equals(subDeptName, currentSubDept, StringComparison.OrdinalIgnoreCase))
            {
                if (tableOpen)
                {
                    sb.Append("</tbody></table>");
                    tableOpen = false;
                }

                currentSubDept = subDeptName;

                sb.Append("<div class='dept-section'>");
                sb.Append("<div class='dept-title'><u>" + HttpUtility.HtmlEncode(currentSubDept) + "</u></div>");
                sb.Append("<table class='data-table'>");
                sb.Append("<thead><tr>");
                sb.Append("<th style='width: 45px;'>S.#</th>");
                sb.Append("<th style='width: 85px;'>Code no</th>");
                sb.Append("<th style='text-align: left; padding-left: 10px;'>Name</th>");
                sb.Append("<th style='width: 220px;'>Duty Timings</th>");
                sb.Append("<th style='width: 110px;'>Off Day</th>");
                sb.Append("</tr></thead><tbody>");
                tableOpen = true;
            }

            serialNo++;
            string codeNo = row["CodeNo"] != DBNull.Value ? row["CodeNo"].ToString() : "";
            string fullName = row["FullName"] != DBNull.Value ? row["FullName"].ToString() : "";
            string dutyTimings = row["DutyTimings"] != DBNull.Value ? row["DutyTimings"].ToString() : "";
            string offDay = row["OffDay"] != DBNull.Value ? row["OffDay"].ToString() : "";

            sb.Append("<tr>");
            sb.Append("<td class='col-sno'>" + serialNo + "</td>");
            sb.Append("<td class='col-code'>" + HttpUtility.HtmlEncode(codeNo) + "</td>");
            sb.Append("<td class='col-name'>" + HttpUtility.HtmlEncode(fullName) + "</td>");
            sb.Append("<td class='col-timings'>" + HttpUtility.HtmlEncode(dutyTimings) + "</td>");
            sb.Append("<td class='col-offday'>" + HttpUtility.HtmlEncode(offDay) + "</td>");
            sb.Append("</tr>");
        }

        if (tableOpen)
        {
            sb.Append("</tbody></table>");
            sb.Append("</div>"); // /dept-section
        }

        sb.Append("</div>"); // /sheet
        sb.Append("</body></html>");

        return sb.ToString();
    }

    // ── CSS Styling matching the paper image layout ─────────────────────────

    private static string GetCss()
    {
        return @"<style>
            @page {
                size: A4 portrait;
                margin: 12mm 10mm 12mm 10mm;
            }
            * {
                box-sizing: border-box;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            body {
                font-family: Arial, 'Times New Roman', sans-serif;
                font-size: 11.5px;
                color: #000;
                margin: 0;
                background: #f1f5f9;
            }
            .toolbar {
                position: sticky;
                top: 0;
                background: #0f172a;
                color: #fff;
                padding: 10px 20px;
                display: flex;
                align-items: center;
                gap: 12px;
                z-index: 1000;
                box-shadow: 0 2px 8px rgba(0,0,0,0.25);
            }
            .toolbar button {
                background: #2563eb;
                color: #fff;
                border: none;
                border-radius: 5px;
                padding: 7px 16px;
                font-size: 13px;
                font-weight: bold;
                cursor: pointer;
            }
            .toolbar button:hover {
                background: #1d4ed8;
            }
            .sheet {
                width: 210mm;
                min-height: 297mm;
                margin: 18px auto;
                background: #fff;
                padding: 14mm 15mm;
                box-shadow: 0 3px 15px rgba(0,0,0,0.12);
            }
            .report-header {
                text-align: center;
                margin-bottom: 18px;
            }
            .report-title {
                font-size: 15px;
                font-weight: bold;
                margin: 0 0 4px 0;
                letter-spacing: 0.5px;
                text-transform: uppercase;
                color: #000;
            }
            .report-subtitle {
                font-size: 12.5px;
                font-weight: bold;
                margin: 0;
                color: #000;
            }
            .dept-section {
                margin-top: 14px;
                page-break-inside: avoid;
            }
            .dept-title {
                font-size: 12px;
                font-weight: bold;
                text-transform: uppercase;
                margin-bottom: 4px;
                letter-spacing: 0.3px;
            }
            .data-table {
                width: 100%;
                border-collapse: collapse;
                border: 1px solid #000;
                margin-bottom: 12px;
            }
            .data-table th, .data-table td {
                border: 1px solid #000;
                padding: 3.5px 6px;
                font-size: 11px;
            }
            .data-table th {
                font-weight: bold;
                background-color: #fafafa;
                text-align: center;
            }
            .col-sno {
                text-align: center;
                font-weight: normal;
            }
            .col-code {
                text-align: center;
                font-weight: normal;
            }
            .col-name {
                text-align: left;
                padding-left: 8px !important;
                font-weight: 500;
            }
            .col-timings {
                text-align: center;
                white-space: nowrap;
            }
            .col-offday {
                text-align: center;
            }
            .empty-message {
                text-align: center;
                padding: 40px;
                color: #64748b;
                font-size: 14px;
            }
            @media print {
                body {
                    background: #fff;
                }
                .no-print {
                    display: none !important;
                }
                .sheet {
                    width: 100%;
                    min-height: auto;
                    margin: 0;
                    padding: 0;
                    box-shadow: none;
                }
                .dept-section {
                    page-break-inside: avoid;
                }
            }
        </style>";
    }
}
