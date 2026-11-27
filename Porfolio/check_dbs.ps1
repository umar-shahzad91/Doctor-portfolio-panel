$dbs = @("BasicDataInfo", "AttendanceDb", "MegaPlusDB", "Membership", "Machine_Attendance", "Restaurant", "Store")
foreach ($db in $dbs) {
    try {
        $conn = New-Object System.Data.SqlClient.SqlConnection("Server=UMAR;Database=$db;Integrated Security=True;TrustServerCertificate=True;")
        $conn.Open()
        $cmd = $conn.CreateCommand()
        $cmd.CommandText = "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME LIKE '%Employee%' OR TABLE_NAME LIKE '%SubDept%'"
        $cnt = $cmd.ExecuteScalar()
        Write-Output "Database $db has $cnt matching tables"
        $conn.Close()
    } catch {
        Write-Output "Database $db failed: $_"
    }
}
