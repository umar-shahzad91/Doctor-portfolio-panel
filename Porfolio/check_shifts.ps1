$conn = New-Object System.Data.SqlClient.SqlConnection("Server=UMAR;Database=BasicDataInfo;Integrated Security=True;TrustServerCertificate=True;")
$conn.Open()
$cmd = $conn.CreateCommand()
$cmd.CommandText = "SELECT * FROM Shift"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) {
    $row = ""
    for ($i=0; $i -lt $reader.FieldCount; $i++) {
        $row += "$($reader.GetName($i))=$($reader.GetValue($i)); "
    }
    Write-Output $row
}
$reader.Close()
$conn.Close()
