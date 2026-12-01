## [Beginner|High] What is SSIS and what is it used for?

SQL Server Integration Services is Microsoft's ETL and workflow tool shipped with SQL Server. It extracts data from many sources (SQL, Oracle, flat files, Excel, XML, APIs), transforms it in a high-performance in-memory pipeline, and loads it into targets such as data warehouses. Also used for data migration, file automation and database maintenance. Packages are built in Visual Studio and deployed to the SSISDB catalog.

## [Beginner|High] What is the difference between Control Flow and Data Flow?

Control Flow orchestrates the workflow: tasks (Execute SQL, Data Flow, File System, Script, Send Mail), containers and precedence constraints determining execution order. Data Flow is inside a Data Flow Task and moves rows from sources through transformations to destinations in memory buffers. Control Flow deals with tasks; Data Flow deals with rows.

## [Beginner|High] What are the different types of containers?

Sequence Container (groups tasks, scopes variables, shares transactions, lets you enable/disable a group), For Loop Container (repeats while a condition holds: counter-based), Foreach Loop Container (iterates over a collection: files in a folder, rows of an ADO recordset, items, nodes, blobs), and the Task Host container that wraps every single task.

## [Beginner|High] What is a precedence constraint?

A connector between control-flow executables that controls whether the next task runs, based on the outcome of the previous one: Success, Failure or Completion, optionally combined with an expression (e.g. only if `@RowCount > 0`). With multiple constraints into one task, choose logical AND (all) or OR (any).

## [Beginner|High] What is the difference between variables and parameters?

Parameters (introduced in 2012) pass values into a package or project from outside before execution: server names, folders, dates, and are set from SSISDB environments or `dtexec`. They are read-only during execution. Variables store values during execution (row counts, file names, result sets), can be changed by tasks/scripts, and are scoped to package, container or task.

## [Beginner|Medium] What is a connection manager?

A reusable object holding connection information (connection string, credentials) for a data source/destination: OLE DB, ADO.NET, Flat File, Excel, FTP, SMTP, Cache, Azure. Tasks and components reference it. Project-level connection managers are shared across packages. Make them dynamic with parameters/expressions for each environment.

## [Intermediate|High] What are synchronous and asynchronous transformations? Give examples of blocking transformations.

Synchronous (non-blocking) transformations process rows in the same buffer and output exactly one row per input row: Derived Column, Data Conversion, Conditional Split, Lookup, Multicast, Row Count. Asynchronous transformations create new buffers. Semi-blocking ones (Merge, Merge Join, Union All, Pivot) can output before reading all input; fully blocking ones (Sort, Aggregate, Fuzzy Grouping/Lookup) must read all input first, consuming memory and slowing large flows.

## [Intermediate|High] Explain the Lookup transformation cache modes.

Full cache loads the whole reference query into memory before processing (fastest, needs memory, reference must be stable). Partial cache starts empty and queries the database on misses, caching the results (good for large references with few used keys). No cache queries the database for every row (slowest; use when the reference changes during the load). A Cache Connection Manager can pre-build a cache from any source and reuse it across lookups/packages.

## [Intermediate|High] How do you handle errors in SSIS?

At row level, configure component error outputs to redirect failing rows (conversion/truncation/lookup no-match) to error tables with ErrorCode/ErrorColumn instead of failing. At task level, use precedence constraints on Failure to run cleanup/notification tasks, event handlers (OnError logs to an audit table and sends email), MaximumErrorCount, and checkpoints for restart. Logging in SSISDB captures messages; SQL Agent alerts on job failure.

## [Intermediate|High] How do you implement an incremental load in SSIS?

Store the last successful load watermark (date/rowversion) in a control table; Execute SQL Task reads it into a variable; the source query extracts rows changed since then; Lookup against the target splits new (No Match → insert) vs existing rows (Match → conditional split on changes → staging table → set-based UPDATE); final Execute SQL Task updates the watermark. Alternatives: CDC components, or load staging and run a T-SQL MERGE.

## [Intermediate|High] What is the difference between the project and package deployment models?

The package deployment model (legacy) deploys individual .dtsx files to the file system or msdb and uses package configurations. The project deployment model (2012+) deploys the whole project as an .ispac to the SSISDB catalog, uses project/package parameters with environments per server, keeps versions, and provides built-in logging and execution reports. New work should use the project model.

## [Intermediate|Medium] What are checkpoints in SSIS?

A restart mechanism: when enabled (CheckpointFileName, CheckpointUsage=IfExists, SaveCheckpoints=True, and FailPackageOnFailure=True on tasks), SSIS writes completed tasks to a checkpoint file; on rerun after failure it skips completed tasks and resumes from the failed one. Data flows restart from their beginning, so design them idempotently. The file is deleted after a successful run.

## [Intermediate|Medium] Merge vs Merge Join vs Union All?

Union All combines multiple inputs into one without requiring sorted input (like SQL UNION ALL): preferred. Merge combines exactly two **sorted** inputs into one sorted output. Merge Join joins two sorted inputs (inner, left outer, full outer) on keys, like a SQL join. Both Merge and Merge Join need sorted inputs, sort in the source queries, not with Sort transformations.

## [Intermediate|Medium] How do you deploy and schedule SSIS packages?

Build the project to an .ispac; deploy to the SSISDB catalog with the Deployment Wizard, SSMS or a CI/CD pipeline (Azure DevOps SSIS deploy task); create environments with server-specific values and map parameters; schedule with a SQL Server Agent job step of type SSIS package referencing the catalog and environment; monitor through SSISDB reports and Agent job history. In Azure, run on an Azure-SSIS Integration Runtime triggered by Azure Data Factory.

## [Advanced|High] How do you improve the performance of a slow SSIS package?

Filter and select only needed columns at the source; sort in SQL and mark outputs as sorted; remove blocking transformations; replace OLE DB Command and SCD wizard with staging + set-based SQL; use full-cache lookups with minimal columns; fast-load destinations with table lock and batch settings; drop/disable indexes during huge loads; tune buffer size/rows (or AutoAdjustBufferSize); run independent flows in parallel (MaxConcurrentExecutables, EngineThreads); avoid unnecessary data conversions; check for buffer spooling and server memory; switch to incremental loads.

## [Advanced|Medium] What are the SSISDB logging levels?

None, **Basic** (default: errors, warnings, task start/finish), Performance (performance stats and errors/warnings, less detail), Verbose (all events including data flow component details, heavy), RuntimeLineage (lineage tracking data), plus custom levels (2016+) choosing specific events. Choose Basic for production; Verbose only for troubleshooting. Clean up old logs via the catalog retention settings (`Retention Period`).

## [Advanced|Medium] How do you run SSIS in the cloud?

Provision an **Azure-SSIS Integration Runtime** in Azure Data Factory (or Synapse): a managed cluster of VMs that runs SSIS packages; host SSISDB in Azure SQL Database/Managed Instance or deploy packages to Azure Files; trigger with ADF's Execute SSIS Package activity. Use a self-hosted IR as proxy or VNet join to reach on-prem sources. Longer-term, migrate logic to native ADF/Fabric pipelines and dataflows.

## [Scenario|High] A package that loads 10 million rows nightly suddenly fails with a truncation error on one column. How do you handle it?

Identify the column from the error (ErrorColumn ID → lineage ID/name in the advanced editor or catalog messages). Short term: configure that component's error output to **redirect** truncated rows to an error table so the rest loads, and alert. Root cause: the source started sending longer values, confirm with data profiling, then widen the staging/target column and the SSIS metadata (refresh external columns), or apply a business rule (trim/substring) agreed with the business. Add a data-quality check that reports length violations.

## [Scenario|High] You need to process every CSV file that lands in a folder, archive successfully processed files and move bad files to an error folder. Design it.

Foreach Loop Container (File enumerator on the inbound folder, `*.csv`, map the file name to a variable). Inside: Flat File connection manager with its ConnectionString set by an expression from the variable; Data Flow (Flat File Source → Data Conversion/validation → error output to an error table → OLE DB Destination fast-load to staging); Execute SQL to merge staging into targets and log the file name/BatchId; File System Task on Success moves the file to Archive (with timestamp), on Failure moves it to Error. Event handler for alerts. Set `DelayValidation=True` because the file doesn't exist at design validation time.

## [Scenario|Medium] The same package must run against DEV, QA and PROD servers with different connection strings and file paths. How do you configure it?

Use the project deployment model: create project parameters (ServerName, DatabaseName, InboundFolder) and use them in connection manager expressions; deploy the same .ispac to each server's SSISDB; create an environment per server with variables holding the values (mark passwords as sensitive); reference the environment from the project and map parameters; SQL Agent job steps choose the environment. No package edits between environments.

## [Scenario|Medium] Your Lookup returns "No Match" for values that clearly exist in the reference table. Why?

Full-cache Lookup comparisons are **case-sensitive, accent-sensitive and type/whitespace-sensitive** (done in SSIS memory, not with the SQL collation). Differences in case, trailing spaces, data type (DT_STR vs DT_WSTR, int vs bigint) or code page cause misses. Fix: UPPER/TRIM both sides (in the reference query and a Derived Column), convert to identical types, or use partial/no cache so SQL's collation applies.
