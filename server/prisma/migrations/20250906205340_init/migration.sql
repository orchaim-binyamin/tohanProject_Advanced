BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[Event] (
    [id] INT NOT NULL IDENTITY(1,1),
    [title] NVARCHAR(1000) NOT NULL,
    [description] NVARCHAR(1000),
    [startAt] DATETIME2 NOT NULL,
    [location] NVARCHAR(1000) NOT NULL,
    [maxSeats] INT NOT NULL,
    [visibility] NVARCHAR(1000) NOT NULL CONSTRAINT [Event_visibility_df] DEFAULT 'PUBLIC',
    [managerId] INT NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Event_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Event_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Registration] (
    [id] INT NOT NULL IDENTITY(1,1),
    [userId] INT NOT NULL,
    [eventId] INT NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Registration_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Registration_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Registration_userId_eventId_key] UNIQUE NONCLUSTERED ([userId],[eventId])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Event_startAt_idx] ON [dbo].[Event]([startAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Event_managerId_idx] ON [dbo].[Event]([managerId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Event_visibility_idx] ON [dbo].[Event]([visibility]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [User_email_idx] ON [dbo].[User]([email]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [User_role_idx] ON [dbo].[User]([role]);

-- AddForeignKey
ALTER TABLE [dbo].[Event] ADD CONSTRAINT [Event_managerId_fkey] FOREIGN KEY ([managerId]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Registration] ADD CONSTRAINT [Registration_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Registration] ADD CONSTRAINT [Registration_eventId_fkey] FOREIGN KEY ([eventId]) REFERENCES [dbo].[Event]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
