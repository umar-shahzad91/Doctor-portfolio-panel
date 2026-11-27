$conn = New-Object System.Data.SqlClient.SqlConnection("Server=UMAR;Database=BasicDataInfo;Integrated Security=True;TrustServerCertificate=True;")
$conn.Open()
$cmd = $conn.CreateCommand()
$cmd.CommandText = "SELECT SubDept_Id, SubDept_Name, Dept_Id FROM SubDepartment ORDER BY SubDept_Name"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) {
    Write-Output "ID: $($reader['SubDept_Id']) | SubDept: $($reader['SubDept_Name']) | DeptID: $($reader['Dept_Id'])"
}
$reader.Close()
$conn.Close()
