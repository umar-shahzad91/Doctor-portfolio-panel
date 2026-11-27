# Duty Timings Report (Golf Club Administration Staff)

Yeh report aapki first image ke exact format aur second image ke connection string (`Server: UMAR`, `Database: BasicDataInfo`) ke mutabiq banayi gayi hai.

## Folder Contents

- **`usp_GetDutyTimingsReport.sql`**: Stored Procedure ka SQL Script jo `Employee`, `Week_Day`, `Shift`, aur `SubDepartment` tables ko join karke group-wise data lata hai.
- **`DutyTimingsReport.aspx`**: ASP.NET Web Forms page (presentation layer).
- **`DutyTimingsReport.aspx.cs`**: C# Code-behind file jo database se data fetch karke printable A4 format generate karti hai.
- **`Web.config`**: Standalone config file jisme `BasicDataInfoConnectionString` set hai.
- **`DutyTimingsReport_SamplePreview.html`**: Ready visual preview file jise aap browser mein double click karke turant check kar sakte hain.

---

## 1. Stored Procedure Run Karna (SSMS)
Aap SSMS mein `BasicDataInfo` database select karke `usp_GetDutyTimingsReport.sql` file ko execute kar dein.

Query logic:
```sql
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
ORDER BY sd.SubDept_Name, ep.EmpID;
```

---

## 2. WebForm Report Run Karna
Aap is folder ko kisi bhi ASP.NET WebForms project mein add kar sakte hain ya directly browser mein open kar sakte hain.

URL parameters (optional):
- `DutyTimingsReport.aspx?FromDate=21st October&ToDate=20th November, 2026`
- `DutyTimingsReport.aspx?SubDeptId=214` (kisi specific department ke liye filter)
- Default call: `DutyTimingsReport.aspx` (sab departments aur default date range ke sath pura chart khulega).
