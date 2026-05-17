'use client'

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"

import * as api from "@/service/api"
import { FleetOverview, Robot, RobotState } from "@/service/type"

export default function Home() {
  const [fleetData, setFleetData] = useState<FleetOverview | null>(null)
  const [selectedRobot, setSelectedRobot] = useState<Robot | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch initial data and set up polling
  useEffect(() => {
    const fetchData = async () => {
      try {
        const overview = await api.getFleetOverview()
        setFleetData(overview)
        
        // Auto-select first robot
        if (overview.robots.length > 0) {
          setSelectedRobot(overview.robots[0])
        }
        
        setLoading(false)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data")
        setLoading(false)
      }
    }

    fetchData()

    // Poll every 1 second for live updates
    const interval = setInterval(fetchData, 1000)

    return () => clearInterval(interval)
  }, [])

  // Movement handlers
  const handleMoveForward = async () => {
    if (!selectedRobot) return
    try {
      await api.moveForward(selectedRobot.robot_id)
    } catch (err) {
      console.error("Move forward error:", err)
    }
  }

  const handleMoveBackward = async () => {
    if (!selectedRobot) return
    try {
      await api.moveBackward(selectedRobot.robot_id)
    } catch (err) {
      console.error("Move backward error:", err)
    }
  }

  const handleTurnLeft = async () => {
    if (!selectedRobot) return
    try {
      await api.turnLeft(selectedRobot.robot_id)
    } catch (err) {
      console.error("Turn left error:", err)
    }
  }

  const handleTurnRight = async () => {
    if (!selectedRobot) return
    try {
      await api.turnRight(selectedRobot.robot_id)
    } catch (err) {
      console.error("Turn right error:", err)
    }
  }

  const handleStop = async () => {
    if (!selectedRobot) return
    try {
      await api.stopRobot(selectedRobot.robot_id)
    } catch (err) {
      console.error("Stop error:", err)
    }
  }

  const handleEmergencyStop = async () => {
    if (!fleetData) return
    // Stop all robots
    try {
      await Promise.all(
        fleetData.robots.map(robot => api.stopRobot(robot.robot_id))
      )
    } catch (err) {
      console.error("Emergency stop error:", err)
    }
  }

  const robotState = selectedRobot?.state
  const onlineRobots = fleetData?.robots.filter(r => r.online).length || 0
  const movingRobots = fleetData?.robots.filter(r => r.state?.status === "MOVING").length || 0

  // Calculate heading rotation
  const getHeadingRotation = (heading: string) => {
    const rotations: Record<string, number> = {
      north: 0,
      east: 90,
      south: 180,
      west: 270,
    }
    return rotations[heading] || 0
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#111318] text-[#e2e2e8]">
        <p className="text-xl">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#111318] text-[#e2e2e8]">
        <p className="text-xl text-[#ffb4ab]">Error: {error}</p>
      </div>
    )
  }

  return (
    <div className="h-screen overflow-hidden bg-[#111318] text-[#e2e2e8]">
      {/* Top Nav Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-6 h-16 w-full bg-[#111318]/10 backdrop-blur-xl border-b border-white/10 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold tracking-tighter text-[#a4e6ff]">ROBOSYNC COMMAND</span>
        </div>
        <nav className="hidden md:flex items-center gap-8 h-full">
          <a className="text-[#a4e6ff] border-b-2 border-[#a4e6ff] pb-1 font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider hover:text-[#a4e6ff] transition-colors" href="#">
            Fleet
          </a>
          <a className="text-[#bbc9cf] font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider hover:text-[#a4e6ff] transition-colors" href="#">
            Missions
          </a>
          <a className="text-[#bbc9cf] font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider hover:text-[#a4e6ff] transition-colors" href="#">
            Analytics
          </a>
          <a className="text-[#bbc9cf] font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider hover:text-[#a4e6ff] transition-colors" href="#">
            Settings
          </a>
        </nav>
        <div className="flex items-center gap-4">
          <button className="p-2 text-[#bbc9cf] hover:text-[#a4e6ff] transition-all duration-300 active:scale-95">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="p-2 text-[#bbc9cf] hover:text-[#a4e6ff] transition-all duration-300 active:scale-95">
            <span className="material-symbols-outlined">help</span>
          </button>
          <div className="h-8 w-8 rounded-full bg-[#282a2e] border border-[#3c494e] flex items-center justify-center">
            <span className="material-symbols-outlined">account_circle</span>
          </div>
        </div>
      </header>

      <div className="flex h-screen pt-16">
        {/* Left Sidebar */}
        <aside className="fixed left-0 top-16 bottom-0 flex flex-col z-40 w-64 bg-[#1e2024]/20 backdrop-blur-2xl border-r border-white/10 shadow-xl">
          <div className="p-4 border-b border-white/5">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-10 h-10 rounded-lg bg-[#a4e6ff]/20 flex items-center justify-center border border-[#a4e6ff]/30">
                <span className="material-symbols-outlined text-[#a4e6ff]">engineering</span>
              </div>
              <div>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium text-[#e2e2e8] leading-tight">Operator Alpha</p>
                <p className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase tracking-widest">Site: Sector 7G</p>
              </div>
            </div>
          </div>
          <ScrollArea className="flex-1 py-4">
            <nav>
              <div className="flex items-center gap-4 bg-[#a4e6ff]/10 text-[#a4e6ff] border-r-4 border-[#a4e6ff] px-4 py-4 transition-all cursor-pointer">
                <span className="material-symbols-outlined">map</span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider">Map</span>
              </div>
              <div className="flex items-center gap-4 text-[#bbc9cf] px-4 py-4 hover:bg-white/5 hover:text-[#e2e2e8] transition-all cursor-pointer">
                <span className="material-symbols-outlined">monitor_heart</span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider">Telemetry</span>
              </div>
              <div className="flex items-center gap-4 text-[#bbc9cf] px-4 py-4 hover:bg-white/5 hover:text-[#e2e2e8] transition-all cursor-pointer">
                <span className="material-symbols-outlined">package_2</span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider">Payloads</span>
              </div>
              <div className="flex items-center gap-4 text-[#bbc9cf] px-4 py-4 hover:bg-white/5 hover:text-[#e2e2e8] transition-all cursor-pointer">
                <span className="material-symbols-outlined">terminal</span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider">Logs</span>
              </div>
              <div className="flex items-center gap-4 text-[#bbc9cf] px-4 py-4 hover:bg-white/5 hover:text-[#e2e2e8] transition-all cursor-pointer">
                <span className="material-symbols-outlined">settings_input_component</span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium tracking-wider">Diagnostics</span>
              </div>
            </nav>
          </ScrollArea>
          <div className="p-4 border-t border-white/5">
            <Button 
              onClick={handleEmergencyStop}
              className="w-full flex items-center justify-center gap-2 bg-[#93000a] text-[#ffdad6] py-3 rounded-lg font-bold uppercase tracking-wider hover:bg-[#ffb4ab] hover:text-[#690005] transition-colors"
            >
              <span className="material-symbols-outlined">error</span>
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-sm">Emergency Stop</span>
            </Button>
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="ml-64 mr-80 flex-1 flex flex-col h-full bg-[#0c0e12] overflow-hidden relative">
          {/* Fleet Overview Cards */}
          <div className="grid grid-cols-5 gap-2 p-4 z-10">
            <Card className="glass-panel glass-stroke p-2 rounded-lg flex flex-col bg-transparent border-white/10">
              <span className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase">Total Robots</span>
              <span className="text-2xl font-bold text-[#a4e6ff]">{fleetData?.total_robots || 0}</span>
            </Card>
            <Card className="glass-panel glass-stroke p-2 rounded-lg flex flex-col bg-transparent border-white/10">
              <span className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase">Active Missions</span>
              <span className="text-2xl font-bold text-[#26fedc]">{fleetData?.active_missions || 0}</span>
            </Card>
            <Card className="glass-panel glass-stroke p-2 rounded-lg flex flex-col bg-transparent border-white/10">
              <span className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase">Online</span>
              <span className="text-2xl font-bold text-[#4cd6ff]">{onlineRobots}</span>
            </Card>
            <Card className="glass-panel glass-stroke p-2 rounded-lg flex flex-col bg-transparent border-white/10">
              <span className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase">Avg Battery</span>
              <span className="text-2xl font-bold text-[#e2e2e8]">
                {fleetData?.robots.length 
                  ? Math.round(fleetData.robots.reduce((sum, r) => sum + (r.state?.battery || 0), 0) / fleetData.robots.length)
                  : 0}%
              </span>
            </Card>
            <Card className="glass-panel glass-stroke p-2 rounded-lg flex flex-col bg-transparent border-white/10">
              <span className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase">Moving</span>
              <span className="text-2xl font-bold text-[#c7fff0]">{movingRobots}</span>
            </Card>
          </div>

          {/* Interactive Robot Map */}
          <div className="flex-1 relative map-grid overflow-hidden">
            {/* Origin Marker */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 border border-[#a4e6ff]/40 rounded-full flex items-center justify-center">
              <div className="w-1 h-1 bg-[#a4e6ff] rounded-full"></div>
              <span className="absolute top-5 text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] opacity-40">(0,0)</span>
            </div>

            {/* Robot Markers - Dynamic based on position */}
            {selectedRobot && robotState && (
              <div 
                className="absolute group cursor-pointer transition-all duration-300"
                style={{
                  left: `calc(50% + ${robotState.x * 2}px)`,
                  top: `calc(50% - ${robotState.y * 2}px)`,
                }}
              >
                <div className="relative">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-transform duration-500 hover:scale-125 ${
                    robotState.status === "MOVING" 
                      ? "bg-[#a4e6ff]/20 border-[#a4e6ff] status-pulse" 
                      : "bg-[#bbc9cf]/20 border-[#bbc9cf]"
                  }`}>
                    <span 
                      className="material-symbols-outlined text-lg transition-transform"
                      style={{ 
                        transform: `rotate(${getHeadingRotation(robotState.heading)}deg)`,
                        color: robotState.status === "MOVING" ? "#a4e6ff" : "#bbc9cf"
                      }}
                    >
                      navigation
                    </span>
                  </div>
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#282a2e] border border-[#a4e6ff]/40 px-2 py-0.5 rounded text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#a4e6ff] whitespace-nowrap shadow-xl">
                    {selectedRobot.robot_id.toUpperCase()}
                  </div>
                  <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-[#282a2e]/90 px-2 py-0.5 rounded text-[9px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] whitespace-nowrap">
                    ({Math.round(robotState.x)}, {Math.round(robotState.y)})
                  </div>
                </div>
              </div>
            )}

            {/* Map Controls */}
            <div className="absolute right-4 top-4 flex flex-col gap-1">
              <Button className="glass-panel glass-stroke p-2 rounded-lg text-[#a4e6ff] hover:bg-[#a4e6ff]/20 transition-all bg-transparent">
                <span className="material-symbols-outlined">add</span>
              </Button>
              <Button className="glass-panel glass-stroke p-2 rounded-lg text-[#a4e6ff] hover:bg-[#a4e6ff]/20 transition-all bg-transparent">
                <span className="material-symbols-outlined">remove</span>
              </Button>
              <Button className="glass-panel glass-stroke p-2 rounded-lg text-[#a4e6ff] hover:bg-[#a4e6ff]/20 transition-all bg-transparent">
                <span className="material-symbols-outlined">my_location</span>
              </Button>
            </div>

            {/* Mission Panel */}
            <div className="absolute bottom-4 left-4 right-4 z-10">
              <div className="glass-panel glass-stroke p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-[#c7fff0]/10 border border-[#c7fff0]/30">
                    <span className="material-symbols-outlined text-[#c7fff0]">assignment_turned_in</span>
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-jetbrains-mono)] text-sm font-medium text-[#e2e2e8]">Mission: Alpha-9</h3>
                    <p className="text-xs font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf]">Target: (200, -150) • Status: IN_PROGRESS</p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="w-48 h-2 bg-[#282a2e] rounded-full overflow-hidden">
                    <div className="h-full bg-[#26fedc] w-2/3"></div>
                  </div>
                  <Button className="px-6 py-2 border border-[#a4e6ff] text-[#a4e6ff] font-[family-name:var(--font-jetbrains-mono)] text-sm rounded-lg hover:bg-[#a4e6ff]/10 transition-all bg-transparent">
                    DETAILS
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Right Sidebar - Live Telemetry */}
        <aside className="fixed right-0 top-16 bottom-0 w-80 flex flex-col z-40 bg-[#1e2024]/20 backdrop-blur-2xl border-l border-white/10 shadow-xl">
          <div className="p-4 border-b border-white/5 bg-[#a4e6ff]/5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl text-[#a4e6ff] font-bold tracking-tight">
                {selectedRobot?.robot_id.toUpperCase() || "NO ROBOT"}
              </h2>
              {robotState && (
                <Badge className={`px-2 py-1 rounded text-[10px] font-bold tracking-widest uppercase flex items-center gap-1 ${
                  robotState.status === "MOVING" 
                    ? "bg-[#00f2d1]/20 text-[#26fedc] border border-[#26fedc]/30" 
                    : "bg-[#bbc9cf]/20 text-[#bbc9cf] border border-[#bbc9cf]/30"
                }`}>
                  {robotState.status === "MOVING" && (
                    <span className="w-2 h-2 rounded-full bg-[#26fedc] status-pulse"></span>
                  )}
                  {robotState.status}
                </Badge>
              )}
            </div>
            <p className="text-xs font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase tracking-wide">
              {selectedRobot?.online ? "ONLINE • Live Updates" : "OFFLINE"}
            </p>
          </div>

          <ScrollArea className="flex-1 p-4 space-y-4">
            {/* Telemetry Stats */}
            <div className="grid grid-cols-2 gap-2">
              <Card className="glass-panel glass-stroke p-2 rounded-lg bg-transparent border-white/10">
                <p className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase mb-1">Position X</p>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-sm text-[#e2e2e8]">
                  {robotState?.x.toFixed(1) || "0.0"} m
                </p>
              </Card>
              <Card className="glass-panel glass-stroke p-2 rounded-lg bg-transparent border-white/10">
                <p className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase mb-1">Position Y</p>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-sm text-[#e2e2e8]">
                  {robotState?.y.toFixed(1) || "0.0"} m
                </p>
              </Card>
              <Card className="glass-panel glass-stroke p-2 rounded-lg bg-transparent border-white/10">
                <p className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase mb-1">Heading</p>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-sm text-[#e2e2e8]">
                  {robotState?.heading.toUpperCase() || "N/A"}
                </p>
              </Card>
              <Card className="glass-panel glass-stroke p-2 rounded-lg bg-transparent border-white/10">
                <p className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase mb-1">Speed</p>
                <p className={`font-[family-name:var(--font-jetbrains-mono)] text-sm ${
                  (robotState?.speed || 0) > 0 ? "text-[#26fedc]" : "text-[#e2e2e8]"
                }`}>
                  {robotState?.speed.toFixed(1) || "0.0"} m/s
                </p>
              </Card>
            </div>

            {/* Battery Level */}
            <Card className="glass-panel glass-stroke p-2 rounded-lg bg-transparent border-white/10">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase">Battery Level</p>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-sm text-[#a4e6ff]">
                  {Math.round(robotState?.battery || 0)}%
                </p>
              </div>
              <div className="flex gap-1 h-4">
                {[1, 2, 3, 4, 5].map((segment) => (
                  <div 
                    key={segment}
                    className={`flex-1 rounded-sm ${
                      (robotState?.battery || 0) >= segment * 20 
                        ? "bg-[#a4e6ff]" 
                        : "bg-[#a4e6ff]/20"
                    }`}
                  />
                ))}
              </div>
            </Card>

            {/* Control Panel */}
            <Card className="glass-panel glass-stroke p-4 rounded-xl bg-transparent border-white/10">
              <p className="text-xs font-[family-name:var(--font-jetbrains-mono)] text-[#e2e2e8] uppercase mb-8 text-center font-bold tracking-widest text-[#a4e6ff]">Manual Overrides</p>
              <div className="grid grid-cols-3 gap-2 mb-8">
                <div className="col-start-2">
                  <Button 
                    onClick={handleMoveForward}
                    className="w-full aspect-square glass-panel glass-stroke rounded-xl flex items-center justify-center text-[#a4e6ff] active:bg-[#a4e6ff]/20 transition-all active:scale-95 bg-transparent hover:bg-[#a4e6ff]/10"
                  >
                    <span className="material-symbols-outlined text-3xl">expand_less</span>
                  </Button>
                </div>
                <div className="col-start-1 row-start-2">
                  <Button 
                    onClick={handleTurnLeft}
                    className="w-full aspect-square glass-panel glass-stroke rounded-xl flex items-center justify-center text-[#a4e6ff] active:bg-[#a4e6ff]/20 transition-all active:scale-95 bg-transparent hover:bg-[#a4e6ff]/10"
                  >
                    <span className="material-symbols-outlined text-3xl">chevron_left</span>
                  </Button>
                </div>
                <div className="col-start-2 row-start-2">
                  <Button 
                    onClick={handleStop}
                    className="w-full aspect-square bg-[#93000a]/20 border border-[#ffb4ab]/50 rounded-xl flex items-center justify-center text-[#ffb4ab] active:bg-[#ffb4ab]/30 transition-all active:scale-95 hover:bg-[#ffb4ab]/20"
                  >
                    <span className="material-symbols-outlined text-3xl">stop_circle</span>
                  </Button>
                </div>
                <div className="col-start-3 row-start-2">
                  <Button 
                    onClick={handleTurnRight}
                    className="w-full aspect-square glass-panel glass-stroke rounded-xl flex items-center justify-center text-[#a4e6ff] active:bg-[#a4e6ff]/20 transition-all active:scale-95 bg-transparent hover:bg-[#a4e6ff]/10"
                  >
                    <span className="material-symbols-outlined text-3xl">chevron_right</span>
                  </Button>
                </div>
                <div className="col-start-2 row-start-3">
                  <Button 
                    onClick={handleMoveBackward}
                    className="w-full aspect-square glass-panel glass-stroke rounded-xl flex items-center justify-center text-[#a4e6ff] active:bg-[#a4e6ff]/20 transition-all active:scale-95 bg-transparent hover:bg-[#a4e6ff]/10"
                  >
                    <span className="material-symbols-outlined text-3xl">expand_more</span>
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase">
                  <span>Thrust Limit</span>
                  <span className="text-[#a4e6ff] font-bold">85%</span>
                </div>
                <Slider defaultValue={[85]} max={100} step={1} className="w-full" />
              </div>
            </Card>

            {/* Diagnostics Log Preview */}
            <div className="space-y-1">
              <p className="text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#bbc9cf] uppercase mb-2">Live Stream Logs</p>
              <Card className="bg-[#0c0e12]/50 p-2 rounded font-[family-name:var(--font-jetbrains-mono)] text-[10px] space-y-1 border border-white/5">
                <p className="text-[#00dfc1]">[14:22:01] CMD: MOV_TO (200, -150)</p>
                <p className="text-[#bbc9cf]">[14:22:02] NAV: Path calculated via Waypoint-4</p>
                <p className="text-[#a4e6ff]">[14:22:04] MOTOR: Velocity ramp 1.2m/s stable</p>
              </Card>
            </div>
          </ScrollArea>

          {/* Footer Stats */}
          <div className="p-4 bg-[#282a2e]/50 border-t border-white/5">
            <div className="flex items-center justify-between text-[11px] font-[family-name:var(--font-jetbrains-mono)]">
              <span className="text-[#bbc9cf] uppercase">Network Latency</span>
              <span className="text-[#26fedc]">24ms</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}