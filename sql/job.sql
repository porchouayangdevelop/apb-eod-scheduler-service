select 
  case a.batname when 'apb_core' then 'core' when 'apb_aml' then 'aml' when 'apb_stp' then 'stp' when 'apb_report' then 'report' end as module, 
  a.batnum as bat_num, 
  date_format(a.batnum, '%Y-%m-%d') as bat_date, 
  date_format(a.batnum, '%r') as start_time, 
  date_format(a.endtime, ' %r') as end_time, 
  timediff(
    max(
      date_format(a.endtime, '%r')
    ), 
    min(
      date_format(a.batnum, '%r')
    )
  ) as usagetime, 
  a.agent, 
  a.jobname, 
  a.GroupName, 
  a.followupjobs, 
  a.status 
from 
  job a 
where 
  a.batname not like '%ATP%' 
  and batnum like concat('%', ?, '%')
  and status in (
    'SKIPPED', 'ERROR', 'SUCCESS', 'STOPPED'
  ) 
group by 
  a.batnum, 
  a.batname 
order by 
  a.batnum, 
  usagetime desc;
