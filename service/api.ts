const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const buildUrl = (path: string) => {
  const cleaned = path.startsWith("/") ? path.slice(1) : path;
  return `${API_BASE_URL}/${cleaned.replace(/\/+$/, "")}/`;
};

const defaultHeaders = () => ({
  "Content-Type": "application/json",
});

// Fleet Overview
export const getFleetOverview = async (): Promise<any> => {
  const url = buildUrl("fleet/overview");
  const res = await fetch(url, { headers: defaultHeaders() });
  if (!res.ok) throw new Error(`Failed to fetch overview: ${res.status}`);
  return res.json();
};

// Missions
export const getMissions = async (): Promise<any> => {
  const url = buildUrl("fleet/missions");
  const res = await fetch(url, { headers: defaultHeaders() });
  if (!res.ok) throw new Error(`Failed to fetch missions: ${res.status}`);
  return res.json();
};

// Movement Commands
export const moveForward = async (robotId: string): Promise<any> => {
  const url = buildUrl(`fleet/robots/${robotId}/forward`);
  const res = await fetch(url, { 
    method: "POST",
    headers: defaultHeaders() 
  });
  if (!res.ok) throw new Error(`Failed to move forward: ${res.status}`);
  return res.json();
};

export const moveBackward = async (robotId: string): Promise<any> => {
  const url = buildUrl(`fleet/robots/${robotId}/backward`);
  const res = await fetch(url, { 
    method: "POST",
    headers: defaultHeaders() 
  });
  if (!res.ok) throw new Error(`Failed to move backward: ${res.status}`);
  return res.json();
};

export const turnLeft = async (robotId: string): Promise<any> => {
  const url = buildUrl(`fleet/robots/${robotId}/left`);
  const res = await fetch(url, { 
    method: "POST",
    headers: defaultHeaders() 
  });
  if (!res.ok) throw new Error(`Failed to turn left: ${res.status}`);
  return res.json();
};

export const turnRight = async (robotId: string): Promise<any> => {
  const url = buildUrl(`fleet/robots/${robotId}/right`);
  const res = await fetch(url, { 
    method: "POST",
    headers: defaultHeaders() 
  });
  if (!res.ok) throw new Error(`Failed to turn right: ${res.status}`);
  return res.json();
};

export const stopRobot = async (robotId: string): Promise<any> => {
  const url = buildUrl(`fleet/robots/${robotId}/stop`);
  const res = await fetch(url, { 
    method: "POST",
    headers: defaultHeaders() 
  });
  if (!res.ok) throw new Error(`Failed to stop robot: ${res.status}`);
  return res.json();
};

export const setSpeed = async (robotId: string, speed: number): Promise<any> => {
  const url = buildUrl(`fleet/robots/${robotId}/speed`);
  const res = await fetch(url, { 
    method: "POST",
    headers: defaultHeaders(),
    body: JSON.stringify({ speed })
  });
  if (!res.ok) throw new Error(`Failed to set speed: ${res.status}`);
  return res.json();
};

// Initialize Session
export const initSession = async (): Promise<any> => {
  try {
    const [overview, missions] = await Promise.all([
      getFleetOverview(),
      getMissions()
    ]);
    return { overview, missions };
  } catch (err) {
    console.error("initSession error:", err);
    throw err;
  }
};
