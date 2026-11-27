using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Web.Services;
using System.Web.Script.Serialization;

public partial class DiabetesDashboard : System.Web.UI.Page
{
    // ----------------------------------------------------------------------
    // Helper classes for JSON payload
    // ----------------------------------------------------------------------
    private class DashboardResponse
    {
        public Dictionary<string, object> PatientOverviewKPIs { get; set; }
        public ChartData PatientByHospital { get; set; }
        public ChartData GenderDistribution { get; set; }
        public ChartData DiabetesTypeDistribution { get; set; }
        public ChartData AgeGroupDistribution { get; set; }
        public ChartData MonthlyRegistrations { get; set; }
        public ChartData ClinicalKPIs { get; set; }
        public ChartData ClinicalTrends { get; set; }
        public ChartData PharmacyKPIs { get; set; }
        public ChartData PharmacyTopCategories { get; set; }
        public ChartData FinancialKPIs { get; set; }
        public ChartData FinancialRevenueTrend { get; set; }
        public ChartData LaboratoryKPIs { get; set; }
        public ChartData LaboratoryTrend { get; set; }
        public ChartData DoctorKPIs { get; set; }
        public ChartData DoctorTop { get; set; }
        public ChartData AppointmentKPIs { get; set; }
        public ChartData AppointmentTrend { get; set; }
        public ChartData AdmissionKPIs { get; set; }
        public ChartData AdmissionTrend { get; set; }
        public ChartData HospitalComparison { get; set; }
    }

    private class ChartData
    {
        public List<string> labels { get; set; } = new List<string>();
        public List<object> data { get; set; } = new List<object>();
    }

    private readonly string _connStr = System.Configuration.ConfigurationManager
                                    .ConnectionStrings["DiabetesConn"].ConnectionString;

    // ----------------------------------------------------------------------
    // WebMethod called by the client side
    // ----------------------------------------------------------------------
    [WebMethod]
    [ScriptMethod(ResponseFormat = ResponseFormat.Json)]
    public static string GetDashboardData(int hospitalId, string startDate,
                                          string endDate, string diabetesType,
                                          string gender, string doctor)
    {
        var page = new DiabetesDashboard(); // instantiate for instance members
        var resp = new DashboardResponse();
        using (var cn = new SqlConnection(page._connStr))
        using (var cmd = new SqlCommand())
        {
            cn.Open();
            cmd.Connection = cn;
            cmd.CommandType = CommandType.StoredProcedure;

            // Helper to add common parameters (some procedures ignore extra ones)
            void AddParams()
            {
                cmd.Parameters.Clear();
                cmd.Parameters.AddWithValue("@HospitalId", hospitalId);
                cmd.Parameters.AddWithValue("@StartDate", (object)startDate ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@EndDate", (object)endDate ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@DiabetesType", (object)diabetesType ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Gender", (object)gender ?? DBNull.Value);
                // Doctor filter is not used in stored procedures, but we keep the placeholder.
            }

            // ------------------------------------------------------------------
            // 1. Patient Overview
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_PatientOverview";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.PatientOverviewKPIs = new Dictionary<string, object>
                    {
                        { "TotalPatients",   rdr["TotalPatients"] },
                        { "ActivePatients",  rdr["ActivePatients"] },
                        { "NewPatients",     rdr["NewPatients"] },
                        { "MalePatients",    rdr["MalePatients"] },
                        { "FemalePatients",  rdr["FemalePatients"] },
                        { "Type1Patients",   rdr["Type1Patients"] },
                        { "Type2Patients",   rdr["Type2Patients"] },
                        { "GestationalPatients", rdr["GestationalPatients"] }
                    };
                }
                rdr.NextResult();
                resp.PatientByHospital = ReadTwoColumn(rdr, "HospitalName", "Patients");
                rdr.NextResult();
                resp.GenderDistribution = ReadTwoColumn(rdr, "Gender", "Count");
                rdr.NextResult();
                resp.DiabetesTypeDistribution = ReadTwoColumn(rdr, "Type", "Count");
                rdr.NextResult();
                resp.AgeGroupDistribution = ReadTwoColumn(rdr, "AgeGroup", "PatientCount");
                rdr.NextResult();
                resp.MonthlyRegistrations = ReadTwoColumn(rdr, "Month", "Registrations");
            }

            // ------------------------------------------------------------------
            // 2. Clinical Analytics
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_ClinicalAnalytics";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.ClinicalKPIs = new ChartData
                    {
                        labels = new List<string> { "FBS_Avg", "RBS_Avg", "PPBS_Avg", "HbA1c_Avg",
                                                    "BP_Systolic", "BP_Diastolic", "KidneyScreened",
                                                    "EyeScreened", "FootScreened", "Complications",
                                                    "ControlledPatients", "UncontrolledPatients", "FollowUpNeeded" },
                        data = new List<object> {
                            rdr["FBS_Avg"], rdr["RBS_Avg"], rdr["PPBS_Avg"], rdr["HbA1c_Avg"],
                            rdr["BP_Systolic"], rdr["BP_Diastolic"], rdr["KidneyScreened"],
                            rdr["EyeScreened"], rdr["FootScreened"], rdr["Complications"],
                            rdr["ControlledPatients"], rdr["UncontrolledPatients"], rdr["FollowUpNeeded"]
                        }
                    };
                }
                rdr.NextResult();
                resp.ClinicalTrends = ReadTwoColumn(rdr, "Month", "FBS"); // generic series
            }

            // ------------------------------------------------------------------
            // 3. Pharmacy Analytics
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_PharmacyAnalytics";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.PharmacyKPIs = new ChartData
                    {
                        labels = new List<string> { "TotalSales", "TotalPurchases", "StockValue",
                                                    "LowStockCount", "ExpiredCount", "NearExpiryCount",
                                                    "ConsumptionUnits" },
                        data = new List<object> {
                            rdr["TotalSales"], rdr["TotalPurchases"], rdr["StockValue"],
                            rdr["LowStockCount"], rdr["ExpiredCount"], rdr["NearExpiryCount"],
                            rdr["ConsumptionUnits"]
                        }
                    };
                }
                rdr.NextResult();
                resp.PharmacyTopCategories = ReadTwoColumn(rdr, "Month", "Sales");
            }

            // ------------------------------------------------------------------
            // 4. Financial Analytics
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_FinancialAnalytics";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.FinancialKPIs = new ChartData
                    {
                        labels = new List<string> { "Revenue", "Expenses", "NetProfit",
                                                    "Collections", "OutstandingPayments",
                                                    "InsuranceClaims", "BillingCount" },
                        data = new List<object> {
                            rdr["Revenue"], rdr["Expenses"], rdr["NetProfit"],
                            rdr["Collections"], rdr["OutstandingPayments"],
                            rdr["InsuranceClaims"], rdr["BillingCount"]
                        }
                    };
                }
                rdr.NextResult();
                resp.FinancialRevenueTrend = ReadTwoColumn(rdr, "Month", "Revenue");
            }

            // ------------------------------------------------------------------
            // 5. Laboratory Analytics
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_LaboratoryAnalytics";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.LaboratoryKPIs = new ChartData
                    {
                        labels = new List<string> { "TotalTests", "CompletedTests", "PendingTests",
                                                    "AbnormalResults", "HbA1cTests",
                                                    "FBS_RBSTests", "LabRevenue" },
                        data = new List<object> {
                            rdr["TotalTests"], rdr["CompletedTests"], rdr["PendingTests"],
                            rdr["AbnormalResults"], rdr["HbA1cTests"],
                            rdr["FBS_RBSTests"], rdr["LabRevenue"]
                        }
                    };
                }
                rdr.NextResult();
                resp.LaboratoryTrend = ReadTwoColumn(rdr, "Month", "Tests");
            }

            // ------------------------------------------------------------------
            // 6. Doctor & Staff Analytics
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_DoctorAnalytics";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.DoctorKPIs = new ChartData
                    {
                        labels = new List<string> { "TotalDoctors", "TotalStaff", "AvgPatientsPerDoctor" },
                        data = new List<object> { rdr["TotalDoctors"], rdr["TotalStaff"], rdr["AvgPatientsPerDoctor"] }
                    };
                }
                rdr.NextResult();
                resp.DoctorTop = ReadTwoColumn(rdr, "DoctorName", "PatientCount");
            }

            // ------------------------------------------------------------------
            // 7. Appointment & Follow‑up Analytics
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_AppointmentAnalytics";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.AppointmentKPIs = new ChartData
                    {
                        labels = new List<string> { "TotalAppointments", "Completed", "Pending",
                                                    "Cancelled", "Missed", "FollowUpDue", "Upcoming" },
                        data = new List<object> {
                            rdr["TotalAppointments"], rdr["Completed"], rdr["Pending"],
                            rdr["Cancelled"], rdr["Missed"], rdr["FollowUpDue"], rdr["Upcoming"]
                        }
                    };
                }
                rdr.NextResult();
                resp.AppointmentTrend = ReadTwoColumn(rdr, "Month", "Appointments");
            }

            // ------------------------------------------------------------------
            // 8. Admission & Complications Analytics
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_AdmissionAnalytics";
            AddParams();
            using (var rdr = cmd.ExecuteReader())
            {
                if (rdr.Read())
                {
                    resp.AdmissionKPIs = new ChartData
                    {
                        labels = new List<string> { "TotalAdmissions", "CurrentInpatients", "Discharged",
                                                    "Readmissions", "EmergencyCases", "TotalComplications",
                                                    "Neuropathy", "Retinopathy", "Nephropathy",
                                                    "DiabeticFoot", "Cardiovascular" },
                        data = new List<object> {
                            rdr["TotalAdmissions"], rdr["CurrentInpatients"], rdr["Discharged"],
                            rdr["Readmissions"], rdr["EmergencyCases"], rdr["TotalComplications"],
                            rdr["Neuropathy"], rdr["Retinopathy"], rdr["Nephropathy"],
                            rdr["DiabeticFoot"], rdr["Cardiovascular"]
                        }
                    };
                }
                rdr.NextResult();
                resp.AdmissionTrend = ReadTwoColumn(rdr, "Month", "Admissions");
            }

            // ------------------------------------------------------------------
            // 9. Hospital Comparison (summary)
            // ------------------------------------------------------------------
            cmd.CommandText = "dbo.sp_Dashboard_HospitalComparison";
            cmd.CommandType = CommandType.StoredProcedure;
            cmd.Parameters.Clear(); // no parameters for this proc
            using (var rdr = cmd.ExecuteReader())
            {
                var labels = new List<string>();
                var revenue = new List<object>();
                var pharmacy = new List<object>();
                var lab = new List<object>();
                while (rdr.Read())
                {
                    labels.Add(rdr["HospitalName"].ToString());
                    revenue.Add(rdr["Revenue"]);
                    pharmacy.Add(rdr["PharmacySales"]);
                    lab.Add(rdr["LabRevenue"]);
                }
                resp.HospitalComparison = new ChartData
                {
                    labels = labels,
                    data = new List<object> { revenue, pharmacy, lab }
                };
            }
        }

        return new JavaScriptSerializer().Serialize(resp);
    }

    // ----------------------------------------------------------------------
    // Helper to read a simple two‑column result set into ChartData
    // ----------------------------------------------------------------------
    private static ChartData ReadTwoColumn(SqlDataReader rdr, string labelCol, string valueCol)
    {
        var cd = new ChartData();
        while (rdr.Read())
        {
            cd.labels.Add(rdr[labelCol].ToString());
            cd.data.Add(rdr[valueCol]);
        }
        return cd;
    }
}
