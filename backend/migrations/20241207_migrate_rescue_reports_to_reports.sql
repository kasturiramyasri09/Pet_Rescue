-- Migration script to move data from rescue_reports to reports table
-- First, ensure the reports table exists

-- 1. Create a backup of the rescue_reports table (optional but recommended)
-- CREATE TABLE IF NOT EXISTS rescue_reports_backup_20241207 AS SELECT * FROM rescue_reports;

-- 2. Migrate data to the reports table
INSERT INTO reports (
    reporter_id,
    report_type,
    title,
    description,
    location,
    report_date,
    contact_name,
    contact_phone,
    status,
    created_at,
    updated_at
)
SELECT 
    user_id as reporter_id,
    'Abandoned' as report_type,
    CONCAT(COALESCE(pet_type, 'Pet'), ' Rescue Report') as title,
    COALESCE(description, 'No description provided') as description,
    COALESCE(location, 'Unknown') as location,
    COALESCE(report_date, NOW()) as report_date,
    'User' as contact_name,
    '0000000000' as contact_phone,
    COALESCE(status, 'pending') as status,
    COALESCE(created_at, NOW()) as created_at,
    COALESCE(updated_at, NOW()) as updated_at
FROM rescue_reports
WHERE NOT EXISTS (
    SELECT 1 FROM reports r 
    WHERE r.report_type = 'Abandoned' 
    AND r.created_at = rescue_reports.created_at
    AND r.description = rescue_reports.description
    LIMIT 1
);

-- 3. Verify the data was migrated correctly
-- SELECT COUNT(*) as migrated_records FROM reports WHERE report_type = 'Abandoned';
-- SELECT COUNT(*) as original_records FROM rescue_reports;

-- 4. Once verified, you can drop the old table (uncomment to run)
-- DROP TABLE IF EXISTS rescue_reports;
