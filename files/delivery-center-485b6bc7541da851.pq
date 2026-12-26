// Full project query. Uses the SourceMode, ServerName and CsvFolder parameters.
let
    FromSQL = SourceMode = "SQL Server",
    Database = Sql.Database(ServerName, "LogisticsDB", [CreateNavigationProperties=false]),
    ReadCSV = (name as text) => Table.PromoteHeaders(
        Csv.Document(File.Contents(CsvFolder & "\" & name & ".csv"),
        [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]), [PromoteAllScalars=true]),
    OrderSource = if FromSQL then Database{[Schema="dbo",Item="orders"]}[Data] else ReadCSV("orders"),
    StoreSource = if FromSQL then Database{[Schema="dbo",Item="stores"]}[Data] else ReadCSV("stores"),
    Fields = {"order_id","store_id","order_status","order_created_hour","order_moment_created",
              "order_moment_finished","order_delivery_fee","order_delivery_cost"},
    SelectedOrders = Table.SelectColumns(OrderSource, Fields),
    SelectedStores = Table.SelectColumns(StoreSource, {"store_id","hub_id"}),
    Clean = (t as table) as table => if FromSQL then t else Table.ReplaceValue(t,"",null,Replacer.ReplaceValue,Table.ColumnNames(t)),
    Orders = Table.TransformColumnTypes(Clean(SelectedOrders),
        {{"order_id",Int64.Type},{"store_id",Int64.Type},{"order_status",type text},
        {"order_created_hour",Int64.Type},{"order_moment_created",type datetime},
        {"order_moment_finished",type datetime},{"order_delivery_fee",Currency.Type},
        {"order_delivery_cost",Currency.Type}}, "en-US"),
    Stores = Table.Buffer(Table.TransformColumnTypes(Clean(SelectedStores),
        {{"store_id",Int64.Type},{"hub_id",Int64.Type}},"en-US")),
    Checked = if Table.RowCount(Stores) <> List.Count(List.Distinct(Stores[store_id]))
        then error "Duplicate store_id in stores. Check the source before joining." else Stores,
    Keys = List.Buffer(Orders[order_id]),
    Validated = if List.NonNullCount(Keys) <> List.Count(Keys) or List.Count(List.Distinct(Keys)) <> List.Count(Keys)
        then error "Each order_id must be present and unique." else Orders,
    Joined = Table.NestedJoin(Validated,{"store_id"},Checked,{"store_id"},"store",JoinKind.LeftOuter),
    Expanded = Table.ExpandTableColumn(Joined,"store",{"hub_id"},{"hub_id"}),
    Day = Table.AddColumn(Expanded,"OrderDate", each Date.From([order_moment_created]),type date),
    Hub = Table.AddColumn(Day,"Hub", each if [hub_id] = null then "Unassigned" else Text.PadStart(Text.From([hub_id],"en-US"),2,"0"),type text),
    Hour = Table.AddColumn(Hub,"Hour",each if [order_created_hour] = null then null else Text.PadStart(Text.From([order_created_hour],"en-US"),2,"0"),type text),
    Cycle = Table.AddColumn(Hour,"CycleSeconds",each
        if [order_status] <> "FINISHED" or [order_moment_created]=null or [order_moment_finished]=null
        or [order_moment_finished] < [order_moment_created] then null
        else Duration.TotalSeconds([order_moment_finished]-[order_moment_created]),type number),
    Pair = Table.AddColumn(Cycle,"ValidPair", each [order_status]="FINISHED" and [order_delivery_fee]<>null and [order_delivery_cost]<>null, type logical),
    Result = Table.SelectColumns(Pair, {"order_id","Hub","OrderDate","Hour","order_status","CycleSeconds","ValidPair","order_delivery_fee","order_delivery_cost"})
in
    Result
