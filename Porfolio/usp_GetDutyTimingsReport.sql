-- ==============================================================================
-- Stored Procedure: usp_GetDutyTimingsReport
-- Database: BasicDataInfo (Server: UMAR)
-- Purpose: Retrieves employee duty timings grouped by SubDepartment
--          matching the Golf Club Administration Staff Duty Timings report format.
-- ==============================================================================

USE [BasicDataInfo]
GO

IF OBJECT_ID('dbo.usp_GetDutyTimingsReport', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetDutyTimingsReport
GO

CREATE PROCEDURE dbo.usp_GetDutyTimingsReport
    @DeptId INT = NULL,
    @SubDeptId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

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
END
GO
