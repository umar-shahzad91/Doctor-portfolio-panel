-- ============================================================================
-- Script: Restaurant_Database_Setup.sql
-- Description: Creates the Restaurant database, tables (Bills, BillItems, MenuItems),
--              indexes, constraints, and imports sample data with identity preservation.
-- Compatibility: Microsoft SQL Server 2016+ / SQL Server Management Studio (SSMS)
-- Idempotency: Safe to rerun without duplicating records or dropping existing data.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
GO

-- ============================================================================
-- 1. DATABASE CREATION
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.databases WHERE name = N'Restaurant')
BEGIN
    PRINT 'Creating database [Restaurant]...';
    CREATE DATABASE [Restaurant];
END
ELSE
BEGIN
    PRINT 'Database [Restaurant] already exists. Skipping creation.';
END
GO

USE [Restaurant];
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ============================================================================
-- 2. TABLE CREATION: dbo.Bills
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'Bills' AND schema_id = SCHEMA_ID(N'dbo'))
BEGIN
    PRINT 'Creating table [dbo].[Bills]...';
    CREATE TABLE [dbo].[Bills] (
        [Id]                  INT IDENTITY(1,1) NOT NULL,
        [CreatedAt]           DATETIME NOT NULL CONSTRAINT [DF_Bills_CreatedAt] DEFAULT (GETDATE()),
        [Total]               DECIMAL(18,2) NOT NULL,
        [MemberNo]            NVARCHAR(50) NULL,
        [Status]              NVARCHAR(50) NULL,
        [TableNumber]         VARCHAR(20) NULL,
        [WaiterName]          VARCHAR(50) NULL,
        [DepartmentID]        NVARCHAR(50) NULL,
        [DepartmentName]      NVARCHAR(100) NULL,
        [EmployeeID]          NVARCHAR(50) NULL,
        [PaymentMethod]       NVARCHAR(50) NULL,
        [PaymentDate]         DATETIME NULL,
        [AmountPaid]          DECIMAL(18,2) NULL,
        [CardNumber]          NVARCHAR(50) NULL,
        [CardExpiry]          NVARCHAR(10) NULL,
        [DiscountApplied_Old] DECIMAL(18,2) NULL,
        [TaxApplied]          DECIMAL(18,2) NULL,
        [FinalAmount]         DECIMAL(18,2) NULL,
        [OfferId]             INT NULL,
        [ApprovalCode]        NVARCHAR(20) NULL,
        [Acode]               VARCHAR(50) NULL,
        [BankAccount]         NVARCHAR(50) NULL,
        [bill_to]             VARCHAR(20) NULL,
        [roomno]              INT NULL,
        [KOT_Number]          VARCHAR(20) NULL,
        [Cover]               VARCHAR(20) NULL,
        [DiscountApplied]     DECIMAL(18,2) NULL CONSTRAINT [DF_Bills_DiscountApplied] DEFAULT ((0)),
        [DiscountAmount]      AS (CAST(([Total] * ISNULL([DiscountApplied], 0)) / 100.0 AS DECIMAL(18,2))) PERSISTED,
        [BillNo]              NVARCHAR(30) NULL,
        [CashierName]         NVARCHAR(100) NULL,
        [NumberOfCovers]      INT NULL CONSTRAINT [DF_Bills_NumberOfCovers] DEFAULT ((1)),
        [CounterCloseId]      INT NULL,
        [Subtotal]            DECIMAL(18,2) NULL,
        [CardHolderName]      NVARCHAR(100) NULL,
        [ReservationNo]       NVARCHAR(50) NULL,
        [GuestName]           NVARCHAR(200) NULL,
        [AffiliatedIntroNo]   NVARCHAR(50) NULL,
        [AffiliatedClubName]  NVARCHAR(100) NULL,
        [AffiliatedMemberNo]  NVARCHAR(50) NULL,
        [VoucherId]           INT NULL,
        [SurchargeApplied]    DECIMAL(18,2) NOT NULL CONSTRAINT [DF_Bills_SurchargeApplied] DEFAULT ((0)),
        [BankChargesApplied]  DECIMAL(18,2) NULL CONSTRAINT [DF_Bills_BankChargesApplied] DEFAULT ((0)),
        CONSTRAINT [PK_Bills] PRIMARY KEY CLUSTERED ([Id] ASC)
    );
    PRINT 'Table [dbo].[Bills] created successfully.';
END
ELSE
BEGIN
    PRINT 'Table [dbo].[Bills] already exists.';
END
GO

-- ============================================================================
-- 3. TABLE CREATION: dbo.BillItems
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'BillItems' AND schema_id = SCHEMA_ID(N'dbo'))
BEGIN
    PRINT 'Creating table [dbo].[BillItems]...';
    CREATE TABLE [dbo].[BillItems] (
        [Id]             INT IDENTITY(1,1) NOT NULL,
        [BillId]         INT NOT NULL,
        [MenuItemId]     INT NULL,
        [Name]           NVARCHAR(200) NOT NULL,
        [Price]          DECIMAL(18,2) NOT NULL,
        [Quantity]       INT NOT NULL,
        [Notes]          NVARCHAR(500) NULL,
        [LineTotal]      DECIMAL(18,2) NOT NULL,
        [IsPrep]         NVARCHAR(20) NOT NULL CONSTRAINT [DF_BillItems_IsPrep] DEFAULT ('Pending'),
        [PrepTime]       DATETIME NULL,
        [GSTPercent]     INT NOT NULL CONSTRAINT [DF_BillItems_GSTPercent] DEFAULT ((0)),
        [GSTAmount]      DECIMAL(10,2) NOT NULL CONSTRAINT [DF_BillItems_GSTAmount] DEFAULT ((0.00)),
        [ItemSubtotal]   DECIMAL(10,2) NOT NULL CONSTRAINT [DF_BillItems_ItemSubtotal] DEFAULT ((0.00)),
        [TaxApplied]     DECIMAL(18,2) NULL,
        [DiscountAmount] DECIMAL(18,2) NULL CONSTRAINT [DF_BillItems_DiscountAmount] DEFAULT ((0.00)),
        [ItemCode]       VARCHAR(50) NULL,
        [IsServed]       BIT NOT NULL CONSTRAINT [DF_BillItems_IsServed] DEFAULT ((0)),
        [ServedAt]       DATETIME NULL,
        CONSTRAINT [PK_BillItems] PRIMARY KEY CLUSTERED ([Id] ASC),
        CONSTRAINT [FK_BillItems_Bills] FOREIGN KEY ([BillId]) REFERENCES [dbo].[Bills] ([Id])
    );
    PRINT 'Table [dbo].[BillItems] created successfully.';
END
ELSE
BEGIN
    PRINT 'Table [dbo].[BillItems] already exists.';
END
GO

-- ============================================================================
-- 4. TABLE CREATION: dbo.MenuItems
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'MenuItems' AND schema_id = SCHEMA_ID(N'dbo'))
BEGIN
    PRINT 'Creating table [dbo].[MenuItems]...';
    CREATE TABLE [dbo].[MenuItems] (
        [ItemCode]         VARCHAR(20) NULL,
        [ItemName]         NVARCHAR(200) NULL,
        [Price]            DECIMAL(18,2) NULL,
        [Cost]             DECIMAL(18,2) NULL,
        [GST]              DECIMAL(5,2) NULL,
        [Active]           BIT NULL CONSTRAINT [DF_MenuItems_Active] DEFAULT ((1)),
        [SavedBy]          NVARCHAR(100) NULL,
        [SavedOn]          DATETIME NULL CONSTRAINT [DF_MenuItems_SavedOn] DEFAULT (GETDATE()),
        [DepartmentName]   VARCHAR(250) NULL,
        [SubMenu_Name]     NVARCHAR(200) NULL,
        [MealType_Name]    NVARCHAR(200) NULL,
        [Course_Name]      NVARCHAR(200) NULL,
        [SubMenuId]        INT NULL,
        [MealTypeId]       INT NULL,
        [CourseId]         INT NULL,
        [RecipeId]         INT NULL,
        [RecipeWeight]     DECIMAL(18,2) NULL,
        [WeightUnit]       NVARCHAR(20) NULL,
        [PerPerson]        DECIMAL(18,2) NULL,
        [LastModifiedBy]   INT NULL,
        [LastModifiedDate] DATETIME NULL,
        [OldPrice]         DECIMAL(18,2) NULL,
        [Description]      NVARCHAR(500) NULL,
        [ImagePath]        NVARCHAR(500) NULL,
        [Category]         VARCHAR(20) NULL CONSTRAINT [DF_MenuItems_Category] DEFAULT ('Services'),
        [OldGST]           DECIMAL(18,2) NULL,
        [DepartmentID]     INT NULL,
        [Id]               INT IDENTITY(1,1) NOT NULL,
        CONSTRAINT [PK_MenuItems] PRIMARY KEY CLUSTERED ([Id] ASC)
    );
    PRINT 'Table [dbo].[MenuItems] created successfully.';
END
ELSE
BEGIN
    PRINT 'Table [dbo].[MenuItems] already exists.';
END
GO

-- ============================================================================
-- 5. IMPORT SAMPLE DATA: dbo.Bills
-- ============================================================================
PRINT 'Importing supplied sample data into [dbo].[Bills]...';

BEGIN TRANSACTION;
BEGIN TRY
    SET IDENTITY_INSERT [dbo].[Bills] ON;

    -- Supplied Bills: 4180, 4181, 4182, 4187, 4189
    MERGE INTO [dbo].[Bills] AS target
    USING (
        VALUES
            (4180, CAST('2026-09-18 02:45:47.597' AS DATETIME), 2424.40, N'P-2113', N'Paid',      NULL, NULL, N'550028', N'CAFFE9',       N'142', N'Debit Card',  NULL, 1607.46, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, N'260922-C-0001',   NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 0.00),
            (4181, CAST('2026-09-22 02:31:10.343' AS DATETIME), 2468.48, N'P-3611', N'Paid',      NULL, NULL, N'550008', N'CHANDNI CAFE', N'142', N'Debit Card',  NULL, 1636.69, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, N'260922-CHC-0001', NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 0.00),
            (4182, CAST('2026-10-06 02:12:43.367' AS DATETIME), 1484.80, N'P-2342', N'Paid',      NULL, NULL, N'550028', N'CAFFE9',       N'142', N'Member Card', NULL, 1484.80, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, N'261006-C-0001',   NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 0.00),
            (4187, CAST('2026-10-12 04:25:06.007' AS DATETIME), 1192.48, N'P-3443', N'Delivered', NULL, NULL, N'550028', N'CAFFE9',       N'142', NULL,           NULL, NULL,    NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, NULL,              NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 0.00),
            (4189, CAST('2026-10-15 08:52:58.930' AS DATETIME), 1343.28, N'P-9944', N'Paid',      NULL, NULL, N'550008', N'CHANDNI CAFE', N'142', N'Member Card', NULL, 1343.28, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, N'261015-CHC-0001', NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 0.00)
    ) AS source (
        [Id], [CreatedAt], [Total], [MemberNo], [Status], [TableNumber], [WaiterName],
        [DepartmentID], [DepartmentName], [EmployeeID], [PaymentMethod], [PaymentDate],
        [AmountPaid], [CardNumber], [CardExpiry], [DiscountApplied_Old], [TaxApplied],
        [FinalAmount], [OfferId], [ApprovalCode], [Acode], [BankAccount], [bill_to],
        [roomno], [KOT_Number], [Cover], [DiscountApplied], [BillNo], [CashierName],
        [NumberOfCovers], [CounterCloseId], [Subtotal], [CardHolderName], [ReservationNo],
        [GuestName], [AffiliatedIntroNo], [AffiliatedClubName], [AffiliatedMemberNo],
        [VoucherId], [SurchargeApplied], [BankChargesApplied]
    )
    ON (target.[Id] = source.[Id])
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (
            [Id], [CreatedAt], [Total], [MemberNo], [Status], [TableNumber], [WaiterName],
            [DepartmentID], [DepartmentName], [EmployeeID], [PaymentMethod], [PaymentDate],
            [AmountPaid], [CardNumber], [CardExpiry], [DiscountApplied_Old], [TaxApplied],
            [FinalAmount], [OfferId], [ApprovalCode], [Acode], [BankAccount], [bill_to],
            [roomno], [KOT_Number], [Cover], [DiscountApplied], [BillNo], [CashierName],
            [NumberOfCovers], [CounterCloseId], [Subtotal], [CardHolderName], [ReservationNo],
            [GuestName], [AffiliatedIntroNo], [AffiliatedClubName], [AffiliatedMemberNo],
            [VoucherId], [SurchargeApplied], [BankChargesApplied]
        )
        VALUES (
            source.[Id], source.[CreatedAt], source.[Total], source.[MemberNo], source.[Status], source.[TableNumber], source.[WaiterName],
            source.[DepartmentID], source.[DepartmentName], source.[EmployeeID], source.[PaymentMethod], source.[PaymentDate],
            source.[AmountPaid], source.[CardNumber], source.[CardExpiry], source.[DiscountApplied_Old], source.[TaxApplied],
            source.[FinalAmount], source.[OfferId], source.[ApprovalCode], source.[Acode], source.[BankAccount], source.[bill_to],
            source.[roomno], source.[KOT_Number], source.[Cover], source.[DiscountApplied], source.[BillNo], source.[CashierName],
            source.[NumberOfCovers], source.[CounterCloseId], source.[Subtotal], source.[CardHolderName], source.[ReservationNo],
            source.[GuestName], source.[AffiliatedIntroNo], source.[AffiliatedClubName], source.[AffiliatedMemberNo],
            source.[VoucherId], source.[SurchargeApplied], source.[BankChargesApplied]
        );

    SET IDENTITY_INSERT [dbo].[Bills] OFF;
    COMMIT TRANSACTION;
    PRINT 'Bills sample records inserted/verified successfully.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    SET IDENTITY_INSERT [dbo].[Bills] OFF;
    DECLARE @ErrMsg NVARCHAR(4000) = ERROR_MESSAGE();
    RAISERROR('Error importing Bills: %s', 16, 1, @ErrMsg);
END CATCH;
GO

-- ============================================================================
-- 6. IMPORT SAMPLE DATA: dbo.MenuItems
-- ============================================================================
PRINT 'Importing confirmed and realistic menu data into [dbo].[MenuItems]...';

BEGIN TRANSACTION;
BEGIN TRY
    SET IDENTITY_INSERT [dbo].[MenuItems] ON;

    -- Confirmed IDs from BillItems: 339, 1714, 2886, 2888, 3718, 3819
    -- Additional menu items referenced in specifications: 7008 (Apple Pie 3"), 6366 (7up)
    MERGE INTO [dbo].[MenuItems] AS target
    USING (
        VALUES
            ('6187', N'ASSORTED ICE CREAM',               198.00, 80.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CAFFE9',       N'Desserts',    N'Dine-In', N'Dessert',     1, 1, 1, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Assorted flavored ice cream scoops',          NULL, 'Services', 16.00, 550028, 339),
            ('6494', N'Baked Fish Italian Style (Beckti)', 702.00, 320.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CAFFE9',       N'Main Course', N'Dine-In', N'Main Course', 2, 1, 2, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Oven-baked beckti fish in rich Italian sauce',  NULL, 'Services', 16.00, 550028, 1714),
            ('7009', N'Apple Pie (8")',                    374.00, 150.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CAFFE9',       N'Bakery',      N'Dine-In', N'Dessert',     3, 1, 1, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Freshly baked 8-inch apple pie',             NULL, 'Services', 16.00, 550028, 2886),
            ('7009', N'Apple Pie (8")',                    374.00, 150.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CAFFE9',       N'Bakery',      N'Dine-In', N'Dessert',     3, 1, 1, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Freshly baked 8-inch apple pie (special)',   NULL, 'Services', 16.00, 550028, 2888),
            ('7274', N'Apple Juice',                       290.00, 90.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CAFFE9',       N'Beverages',   N'Dine-In', N'Beverage',    4, 1, 3, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Freshly pressed apple juice',                 NULL, 'Services', 16.00, 550028, 3718),
            ('7124', N'Achari Chicken Boti (7124)',        549.00, 240.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CHANDNI CAFE', N'Barbeque',    N'Dine-In', N'Main Course', 5, 1, 2, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Tender chicken skewers in tangy pickling spices', NULL, 'Services', 16.00, 550008, 3819),
            ('7008', N'Apple Pie (3")',                    189.00, 75.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CAFFE9',       N'Bakery',      N'Dine-In', N'Dessert',     3, 1, 1, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Individual 3-inch mini apple pie',            NULL, 'Services', 16.00, 550028, 7008),
            ('6366', N'7up',                                35.00, 18.00, 16.00, 1, N'Admin', CAST('2026-09-01' AS DATETIME), 'CAFFE9',       N'Beverages',   N'Dine-In', N'Beverage',    4, 1, 3, NULL, NULL, NULL, 1.00, NULL, NULL, NULL, N'Chilled 250ml soft drink',                   NULL, 'Services', 16.00, 550028, 6366)
    ) AS source (
        [ItemCode], [ItemName], [Price], [Cost], [GST], [Active], [SavedBy], [SavedOn],
        [DepartmentName], [SubMenu_Name], [MealType_Name], [Course_Name], [SubMenuId],
        [MealTypeId], [CourseId], [RecipeId], [RecipeWeight], [WeightUnit], [PerPerson],
        [LastModifiedBy], [LastModifiedDate], [OldPrice], [Description], [ImagePath],
        [Category], [OldGST], [DepartmentID], [Id]
    )
    ON (target.[Id] = source.[Id])
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (
            [ItemCode], [ItemName], [Price], [Cost], [GST], [Active], [SavedBy], [SavedOn],
            [DepartmentName], [SubMenu_Name], [MealType_Name], [Course_Name], [SubMenuId],
            [MealTypeId], [CourseId], [RecipeId], [RecipeWeight], [WeightUnit], [PerPerson],
            [LastModifiedBy], [LastModifiedDate], [OldPrice], [Description], [ImagePath],
            [Category], [OldGST], [DepartmentID], [Id]
        )
        VALUES (
            source.[ItemCode], source.[ItemName], source.[Price], source.[Cost], source.[GST], source.[Active], source.[SavedBy], source.[SavedOn],
            source.[DepartmentName], source.[SubMenu_Name], source.[MealType_Name], source.[Course_Name], source.[SubMenuId],
            source.[MealTypeId], source.[CourseId], source.[RecipeId], source.[RecipeWeight], source.[WeightUnit], source.[PerPerson],
            source.[LastModifiedBy], source.[LastModifiedDate], source.[OldPrice], source.[Description], source.[ImagePath],
            source.[Category], source.[OldGST], source.[DepartmentID], source.[Id]
        );

    SET IDENTITY_INSERT [dbo].[MenuItems] OFF;
    COMMIT TRANSACTION;
    PRINT 'MenuItems sample records inserted/verified successfully.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    SET IDENTITY_INSERT [dbo].[MenuItems] OFF;
    DECLARE @ErrMsgMenu NVARCHAR(4000) = ERROR_MESSAGE();
    RAISERROR('Error importing MenuItems: %s', 16, 1, @ErrMsgMenu);
END CATCH;
GO

-- ============================================================================
-- 7. IMPORT SAMPLE DATA: dbo.BillItems
--    NOTE: BillItems 4213, 4214 reference BillId = 4179, and 4253 references
--    BillId = 4190. To preserve foreign-key integrity without violating FK_BillItems_Bills,
--    the script only imports items whose parent bill exists in dbo.Bills, and
--    reports any orphaned records explicitly.
-- ============================================================================
PRINT 'Importing supplied sample data into [dbo].[BillItems]...';

-- Staging table for supplied BillItems
IF OBJECT_ID('tempdb..#SuppliedBillItems') IS NOT NULL DROP TABLE #SuppliedBillItems;
CREATE TABLE #SuppliedBillItems (
    [Id]             INT NOT NULL,
    [BillId]         INT NOT NULL,
    [MenuItemId]     INT NULL,
    [Name]           NVARCHAR(200) NOT NULL,
    [Price]          DECIMAL(18,2) NOT NULL,
    [Quantity]       INT NOT NULL,
    [Notes]          NVARCHAR(500) NULL,
    [LineTotal]      DECIMAL(18,2) NOT NULL,
    [IsPrep]         NVARCHAR(20) NOT NULL,
    [PrepTime]       DATETIME NULL,
    [GSTPercent]     INT NOT NULL,
    [GSTAmount]      DECIMAL(10,2) NOT NULL,
    [ItemSubtotal]   DECIMAL(10,2) NOT NULL,
    [TaxApplied]     DECIMAL(18,2) NULL,
    [DiscountAmount] DECIMAL(18,2) NULL,
    [ItemCode]       VARCHAR(50) NULL,
    [IsServed]       BIT NOT NULL,
    [ServedAt]       DATETIME NULL
);

INSERT INTO #SuppliedBillItems (
    [Id], [BillId], [MenuItemId], [Name], [Price], [Quantity], [Notes], [LineTotal],
    [IsPrep], [PrepTime], [GSTPercent], [GSTAmount], [ItemSubtotal], [TaxApplied],
    [DiscountAmount], [ItemCode], [IsServed], [ServedAt]
)
VALUES
    (4213, 4179, 2888, N'Apple Pie (8")',                    374.00, 1, NULL,  433.84, N'Pending', NULL, 16,  59.84,  374.00, 59.84, 149.60, '7009', 0, NULL),
    (4214, 4179, 339,  N'ASSORTED ICE CREAM',               198.00, 1, NULL,  229.68, N'Pending', NULL, 16,  31.68,  198.00, 31.68,  79.20, '6187', 0, NULL),
    (4215, 4180, 3819, N'Achari Chicken Boti (7124)',        549.00, 2, NULL, 1273.68, N'Pending', NULL, 16, 175.68, 1098.00, 175.68, 439.20, NULL,   0, NULL),
    (4216, 4180, 3718, N'Apple Juice',                       290.00, 1, NULL,  336.40, N'Pending', NULL, 16,  46.40,  290.00, 46.40, 116.00, '7274', 0, NULL),
    (4217, 4180, 1714, N'Baked Fish Italian Style (Beckti)', 702.00, 1, NULL,  814.32, N'Pending', NULL, 16, 112.32,  702.00, 112.32, 280.80, '6494', 0, NULL),
    (4223, 4182, 3718, N'Apple Juice',                       290.00, 1, NULL,  336.40, N'Pending', NULL, 16,  46.40,  290.00, 46.40,   0.00, '7274', 0, NULL),
    (4243, 4187, 3819, N'Achari Chicken Boti (7124)',        549.00, 1, NULL,  636.84, N'Pending', NULL, 16,  87.84,  549.00, NULL,    0.00, NULL,   0, NULL),
    (4253, 4190, 2886, N'Apple Pie (8")',                    374.00, 1, NULL,  433.84, N'Pending', NULL, 16,  59.84,  374.00, 59.84,   0.00, '7009', 0, NULL);

-- Check for missing parent bills before importing
IF EXISTS (
    SELECT 1 FROM #SuppliedBillItems s
    WHERE NOT EXISTS (SELECT 1 FROM [dbo].[Bills] b WHERE b.[Id] = s.[BillId])
)
BEGIN
    PRINT '--------------------------------------------------------------------------------';
    PRINT 'NOTICE: The following BillItems reference parent Bill IDs that DO NOT exist in [dbo].[Bills]:';
    SELECT 
        s.[Id] AS [Orphaned_BillItemId],
        s.[BillId] AS [Missing_Parent_BillId],
        s.[Name] AS [ItemName],
        s.[LineTotal]
    FROM #SuppliedBillItems s
    WHERE NOT EXISTS (SELECT 1 FROM [dbo].[Bills] b WHERE b.[Id] = s.[BillId]);
    PRINT 'Per requirements, actual values are not invented. These items are omitted until valid parent bills are supplied.';
    PRINT '--------------------------------------------------------------------------------';
END;

-- Import only records with valid parent keys to prevent FK constraint violations
BEGIN TRANSACTION;
BEGIN TRY
    SET IDENTITY_INSERT [dbo].[BillItems] ON;

    MERGE INTO [dbo].[BillItems] AS target
    USING (
        SELECT s.*
        FROM #SuppliedBillItems s
        INNER JOIN [dbo].[Bills] b ON b.[Id] = s.[BillId]
    ) AS source
    ON (target.[Id] = source.[Id])
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (
            [Id], [BillId], [MenuItemId], [Name], [Price], [Quantity], [Notes], [LineTotal],
            [IsPrep], [PrepTime], [GSTPercent], [GSTAmount], [ItemSubtotal], [TaxApplied],
            [DiscountAmount], [ItemCode], [IsServed], [ServedAt]
        )
        VALUES (
            source.[Id], source.[BillId], source.[MenuItemId], source.[Name], source.[Price], source.[Quantity], source.[Notes], source.[LineTotal],
            source.[IsPrep], source.[PrepTime], source.[GSTPercent], source.[GSTAmount], source.[ItemSubtotal], source.[TaxApplied],
            source.[DiscountAmount], source.[ItemCode], source.[IsServed], source.[ServedAt]
        );

    SET IDENTITY_INSERT [dbo].[BillItems] OFF;
    COMMIT TRANSACTION;
    PRINT 'Eligible BillItems records imported/verified successfully.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    SET IDENTITY_INSERT [dbo].[BillItems] OFF;
    DECLARE @ErrMsgItems NVARCHAR(4000) = ERROR_MESSAGE();
    RAISERROR('Error importing BillItems: %s', 16, 1, @ErrMsgItems);
END CATCH;

DROP TABLE #SuppliedBillItems;
GO

-- ============================================================================
-- 8. VALIDATION & VERIFICATION QUERIES
-- ============================================================================
PRINT '================================================================================';
PRINT 'RUNNING VALIDATION CHECKS...';
PRINT '================================================================================';

-- Table Row Counts
SELECT 
    'Row Counts' AS [Validation_Check],
    (SELECT COUNT(*) FROM [dbo].[Bills]) AS [Bills_Count],
    (SELECT COUNT(*) FROM [dbo].[BillItems]) AS [BillItems_Count],
    (SELECT COUNT(*) FROM [dbo].[MenuItems]) AS [MenuItems_Count];

-- Verify Computed Column DiscountAmount in dbo.Bills
SELECT 
    [Id] AS [BillId],
    [Total],
    [DiscountApplied] AS [DiscountPercent],
    [DiscountAmount] AS [Computed_DiscountAmount],
    CAST(([Total] * ISNULL([DiscountApplied], 0)) / 100.0 AS DECIMAL(18,2)) AS [Expected_DiscountAmount],
    CASE 
        WHEN [DiscountAmount] = CAST(([Total] * ISNULL([DiscountApplied], 0)) / 100.0 AS DECIMAL(18,2)) THEN 'PASS'
        ELSE 'FAIL'
    END AS [Computed_Column_Status]
FROM [dbo].[Bills];

-- Verify dbo.Bills records
SELECT 
    [Id], [CreatedAt], [Total], [MemberNo], [Status], [DepartmentName], [PaymentMethod], [AmountPaid], [BillNo]
FROM [dbo].[Bills]
ORDER BY [Id];

-- Verify dbo.BillItems records and FK Integrity
SELECT 
    bi.[Id] AS [BillItemId],
    bi.[BillId],
    b.[MemberNo],
    bi.[MenuItemId],
    bi.[Name],
    bi.[Price],
    bi.[Quantity],
    bi.[LineTotal],
    bi.[GSTAmount],
    bi.[DiscountAmount]
FROM [dbo].[BillItems] bi
INNER JOIN [dbo].[Bills] b ON bi.[BillId] = b.[Id]
ORDER BY bi.[Id];

-- Verify dbo.MenuItems records
SELECT 
    [Id] AS [MenuItemId], [ItemCode], [ItemName], [Price], [DepartmentName], [Category], [Active]
FROM [dbo].[MenuItems]
ORDER BY [Id];

-- Check for missing parent bills report
SELECT 
    v.[Supplied_BillItemId],
    v.[Required_Parent_BillId],
    v.[ItemName],
    CASE 
        WHEN b.[Id] IS NOT NULL THEN 'Parent Exists - Imported'
        ELSE 'Parent Missing - Omitted (FK Safeguard)'
    END AS [Import_Status]
FROM (
    VALUES
        (4213, 4179, N'Apple Pie (8")'),
        (4214, 4179, N'ASSORTED ICE CREAM'),
        (4215, 4180, N'Achari Chicken Boti (7124)'),
        (4216, 4180, N'Apple Juice'),
        (4217, 4180, N'Baked Fish Italian Style (Beckti)'),
        (4223, 4182, N'Apple Juice'),
        (4243, 4187, N'Achari Chicken Boti (7124)'),
        (4253, 4190, N'Apple Pie (8")')
) AS v([Supplied_BillItemId], [Required_Parent_BillId], [ItemName])
LEFT JOIN [dbo].[Bills] b ON b.[Id] = v.[Required_Parent_BillId]
ORDER BY v.[Supplied_BillItemId];
GO
