// Robot State from ROS
export interface RobotState {
  robot_id: string;
  x: number;
  y: number;
  heading: "north" | "east" | "south" | "west";
  speed: number;
  max_speed: number;
  battery: number;
  status: "IDLE" | "MOVING" | "REVERSING";
}

// Robot from Django API
export interface Robot {
  robot_id: string;
  online: boolean;
  state: RobotState | null;
}

// Fleet Overview Response
export interface FleetOverview {
  total_robots: number;
  active_missions: number;
  robots: Robot[];
}

// Mission
export interface Mission {
  mission_id: string;
  robot_id: string;
  start_x: number;
  start_y: number;
  target_x: number;
  target_y: number;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  created_at: string;
  updated_at: string;
}

// Init Session Response
export interface SessionData {
  overview: FleetOverview;
  missions: Mission[];
}
