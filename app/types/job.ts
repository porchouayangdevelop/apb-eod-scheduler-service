export interface IBatch {
  id?: number;
  bat_name: string;
  bat_num: string;
  bat_date: string;
  start_time: string;
  end_time: string;
  usage_time: string;
  status: string;
}

export interface IJob {
  id?: number;
  module: string;
  bat_num: string;
  bat_date: string;
  start_time: string;
  end_time: string;
  usage_time: string;
  agent: string;
  job_name: string;
  group_name: string;
  follow_up_job: string;
  status: string;
}


