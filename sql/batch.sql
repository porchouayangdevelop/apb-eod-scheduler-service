SELECT CASE a.batname
         WHEN 'apb_core' THEN 'core'
         WHEN 'apb_aml' THEN 'aml'
         WHEN 'apb_stp' THEN 'stp'
         WHEN 'apb_report' THEN 'report'
         END                                                  AS module,
       a.batnum,
       DATE_FORMAT(a.batnum, '%Y-%m-%d')                      AS batch_date,
       DATE_FORMAT(a.batnum, '%r')                            AS start_time,
       DATE_FORMAT(a.endtime, '%r')                           AS end_time,
       TIME_FORMAT(TIMEDIFF(a.endtime, a.batnum), '%H:%i:%s') AS usagetime,
       CASE a.status
         WHEN 'STOPPED' THEN 'SUCCESS'
         END                                                  AS status
FROM batch a
WHERE a.batname NOT LIKE '%ATP%'
  AND batnum LIKE CONCAT ('%', ?, '%')
ORDER BY a.batnum, usagetime DESC;