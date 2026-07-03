-- Backfill report status history for existing reports
-- This will create an initial history entry for each report

-- For approved reports
INSERT INTO report_status_history (report_id, status, changed_by, notes, created_at)
SELECT 
    r.report_id, 
    r.status, 
    r.reporter_id, 
    CONCAT('Initial status: ', r.status, '. ', 
           CASE 
               WHEN r.shelter_id IS NOT NULL THEN CONCAT('Assigned to shelter ID: ', r.shelter_id, '. ')
               ELSE '' 
           END,
           IFNULL(CONCAT('Notes: ', r.admin_notes), '')) as notes,
    r.updated_at as created_at
FROM reports r
WHERE r.status = 'Approved';

-- For pending reports
INSERT INTO report_status_history (report_id, status, changed_by, notes, created_at)
SELECT 
    r.report_id, 
    r.status, 
    r.reporter_id, 
    CONCAT('Report created with status: ', r.status),
    r.created_at
FROM reports r
WHERE r.status = 'Pending';

-- For any other statuses that might exist
INSERT INTO report_status_history (report_id, status, changed_by, notes, created_at)
SELECT 
    r.report_id, 
    r.status, 
    r.reporter_id, 
    CONCAT('Report status: ', r.status, '. ', IFNULL(CONCAT('Notes: ', r.admin_notes), '')),
    COALESCE(r.updated_at, r.created_at) as created_at
FROM reports r
WHERE r.status NOT IN ('Approved', 'Pending');

-- Verify the results
SELECT COUNT(*) as history_entries_created FROM report_status_history;
