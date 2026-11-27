<%@ Page Title="Duty Timings Report" Language="C#" AutoEventWireup="true" CodeFile="DutyTimingsReport.aspx.cs" Inherits="DutyTimingsReport" %>
<%--
    DutyTimingsReport.aspx
    ─────────────────────────────────────────────────────────────
    Print-ready Web Form report matching the Golf Club Administration 
    Duty Timings format.
    
    Data is queried from BasicDataInfo (Server: UMAR) via stored procedure
    usp_GetDutyTimingsReport (or direct query fallback) and rendered 
    to the response stream or displayed in browser.
--%>
