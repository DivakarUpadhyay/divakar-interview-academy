## [Beginner|High] What is SSRS and what are its main components?

SQL Server Reporting Services is a server-based reporting platform for creating, deploying and delivering paginated reports. Components: report designers (Visual Studio Reporting Services Projects, Report Builder), the Report Server Windows service (processing, rendering, scheduling), the ReportServer and ReportServerTempDB databases, the web portal and web service, and Report Server Configuration Manager. Reports are RDL (XML) files.

## [Beginner|High] What is the difference between a table, matrix and list?

All three are forms of the tablix data region. A table has fixed columns and dynamic rows (detail and group rows). A matrix has dynamic rows and dynamic columns based on groups: a pivot/cross-tab (e.g. products × months with totals). A list repeats a free-form layout per row or group, good for cards, labels or forms.

## [Beginner|High] What is the difference between a shared and an embedded data source?

A shared data source (.rds) is stored once on the report server and reused by many reports; changing it (e.g. server name, credentials) updates all of them. An embedded data source belongs to a single report. Shared ones simplify environment changes and credential management; subscriptions and caching need stored credentials.

## [Beginner|High] What are report parameters? How do you create cascading parameters?

Parameters let users filter reports (dates, region) and are passed into dataset queries. Cascading parameters are dependent: the available values of a child parameter come from a dataset that uses the parent parameter (Country → State → City). The parent must appear before the child in the parameter list; changing the parent refreshes the child's list.

## [Beginner|Medium] What rendering/export formats does SSRS support?

HTML (web), PDF, Excel (XLSX), Word (DOCX), PowerPoint (PPTX, 2016+), CSV, XML, TIFF/image, MHTML (web archive). Data-only formats (CSV, XML) ignore layout. Page breaks, page size and hidden items behave differently per renderer: test each required format.

## [Intermediate|High] What is the difference between drill-down and drill-through reports?

Drill-down shows/hides detail rows within the same report by toggling group visibility (+/− icons): all data is already retrieved. Drill-through opens a different (target) report when you click an item, passing parameters (e.g. click a region total → regional detail report), the target runs its own query only when requested.

## [Intermediate|High] How do you pass a multi-value parameter to a stored procedure?

Stored procedures can't receive SSRS multi-value arrays directly. In the dataset parameter, pass `=Join(Parameters!Region.Value, ",")` and split it in SQL using `STRING_SPLIT(@Regions, ',')` (2016+), a table-valued function or XML/JSON. With an embedded text query, `WHERE Region IN (@Region)` works natively because SSRS expands the list.

## [Intermediate|High] What are subscriptions? Standard vs data-driven?

Subscriptions automatically deliver reports on a schedule or event to email, a file share or SharePoint. Standard subscriptions have fixed recipients, parameters and format defined by the user. Data-driven subscriptions (Enterprise edition) get recipients, delivery settings and parameter values from a query at runtime, so each person receives a personalised report. Both rely on SQL Server Agent and stored credentials.

## [Intermediate|High] How do you improve SSRS report performance?

Check ExecutionLog3 to see whether data retrieval, processing or rendering dominates. Optimise queries/stored procedures and indexes, return only needed rows/columns, filter in SQL rather than dataset filters, push aggregations to SQL, avoid subreports in detail rows (use joins/Lookup/drill-through), reduce complex expressions, use caching, snapshots or shared dataset caching for expensive reports, and schedule heavy reports via subscriptions.

## [Intermediate|Medium] What is the difference between caching and snapshots?

A cached report is a temporary copy of a processed report (per parameter set) kept for a configured time after the first user runs it; it expires and refreshes on demand. A snapshot is executed on a schedule and stored as a point-in-time copy that all users see until the next snapshot; report history can retain old snapshots. Both require stored credentials and reduce load on the source database.

## [Intermediate|Medium] How do you show "Page X of Y" and alternating row colours?

Footer textbox: `="Page " & Globals!PageNumber & " of " & Globals!TotalPages`. Alternating rows: set the detail row's BackgroundColor to `=IIf(RowNumber(Nothing) Mod 2 = 0, "WhiteSmoke", "White")`.

## [Intermediate|Medium] How do you implement row-level security in SSRS?

Pass the built-in `User!UserID` (domain\user) to the dataset query or stored procedure and filter data by a user-to-region mapping table. Hide the parameter (or make it internal) so users can't change it. Alternatively use database-level security with Kerberos delegation (the user's identity flows to SQL Server with Row-Level Security). Item-level roles control who can open the report at all.

## [Advanced|Medium] What is the Lookup function? How is it different from a subreport?

`Lookup(source_expr, dest_expr, result_expr, "Dataset")` returns a value from another dataset by matching keys (`LookupSet` returns many, `MultiLookup` takes many keys). It combines data from two datasets (even different data sources) within one tablix without a SQL join. A subreport is a whole separate report rendered inside the container and executes its own query per instance: heavier. Lookup works in memory, so very large lookup datasets are slow too.

## [Advanced|Medium] What happened to SSRS after SQL Server 2022?

Microsoft announced that SQL Server 2022 Reporting Services is the last SSRS release; from SQL Server 2025, **Power BI Report Server** is the on-premises reporting solution, hosting both paginated (RDL) reports and Power BI reports. SSRS 2022 stays supported under its normal lifecycle. Cloud reporting moves to paginated reports in the Power BI service/Fabric. Existing RDL skills carry over.

## [Scenario|High] A report takes 3 minutes to open. ExecutionLog3 shows TimeDataRetrieval 170 seconds. What do you do?

The bottleneck is the query. Capture the dataset's SQL (stored procedure) with the actual execution plan; look for scans, missing indexes, non-SARGable predicates on date parameters, parameter sniffing (the same proc fast in SSMS but slow from SSRS: use `OPTION (RECOMPILE)` or local variables), and returning far more rows than displayed. Add covering indexes, pre-aggregate in SQL, limit default parameter ranges, and consider caching/snapshots or a summary table refreshed by ETL.

## [Scenario|High] Managers want each region's sales report emailed to them every Monday, but only their region. How?

Use a **data-driven subscription** (Enterprise edition): a query against a table of managers (Email, RegionId, Format) drives the subscription; map the Region parameter to RegionId and the To field to Email; schedule weekly Monday 8 AM; deliver as PDF. On Standard edition, create one standard subscription per manager, or use a SQL Agent job/.NET service that calls the SSRS REST/URL API to render per region and email it.

## [Scenario|Medium] A report looks fine in the browser but the PDF export has blank pages. Why?

The report body width + left/right margins exceeds the page width (Report Properties → Page size), so the renderer spills onto extra pages; or there's empty space at the right edge of the body; or `ConsumeContainerWhitespace` is false. Fix: make body width ≤ page width − margins, set ConsumeContainerWhitespace = True, shrink the body to fit the content, and check page break settings.

## [Scenario|Medium] Subscriptions suddenly stopped sending emails. How do you troubleshoot?

Check SQL Server Agent is running and the subscription jobs exist and succeed; review the subscription's status in the web portal; check the SSRS logs (`LogFiles` folder) and `ExecutionLog3`; verify the SMTP settings in Configuration Manager (server, port, sender address, authentication) and that the SMTP server accepts relays from the report server; confirm stored credentials of the data source are still valid (expired passwords break unattended runs); and check whether the report's parameters changed and invalidated the subscription.
