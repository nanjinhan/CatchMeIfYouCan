import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, Unlock, ShieldCheck, History, Smartphone, 
  Settings, ChevronLeft, Wifi, RefreshCw, CheckCircle2,
  Battery, Globe, Zap, Moon, Bell, Volume2, Info, Cloud
} from 'lucide-react';

// --- 테마 디자인 시스템 ---
const THEME = {
  bg: '#F3F4F6',          // 전체 배경
  card: '#FFFFFF',        // 카드 배경
  primary: '#2563EB',     // 메인 블루
  primaryDark: '#1E40AF', // 진한 블루
  danger: '#EF4444',      // 경고 레드
  success: '#10B981',     // 성공 그린
  textMain: '#111827',    // 메인 텍스트
  textSub: '#6B7280',     // 서브 텍스트
  border: '#E5E7EB',      // 테두리
  shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  glow: '0 0 15px rgba(37, 99, 235, 0.3)'
};

export default function App() {
  const [screen, setScreen] = useState('connecting');
  const [isLocked, setIsLocked] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false); 
  const [connectStep, setConnectStep] = useState(0);
  
  // 설정 상태
  const [settings, setSettings] = useState({
    autoLock: true,
    sensor: false,
    sound: true,
    push: true,
    led: true,
    vibration: true,
    nightMode: false
  });

  const [logs, setLogs] = useState(generateDummyLogs());

  // --- 1. 앱 실행 시 (IoT 서버 접속 시퀀스) ---
  useEffect(() => {
    if (screen === 'connecting') {
      const timers = [
        setTimeout(() => setConnectStep(1), 1200),
        setTimeout(() => setConnectStep(2), 2400),
        setTimeout(() => setScreen('home'), 3800)
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [screen]);

  // --- 로그 추가 ---
  const addLog = (event, type = 'info') => {
    const time = new Date().toLocaleTimeString('ko-KR', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [{ time, event, type, id: Date.now() }, ...prev]);
  };

  // --- 2. 메인 로직 (원격 제어) ---
  const handleToggleLock = () => {
    if (isProcessing) return;

    setIsProcessing(true); 
    const targetState = !isLocked;
    
    // 로그도 '원격' 느낌으로 변경
    addLog(targetState ? "원격 잠금 명령 전송 중..." : "원격 해제 명령 전송 중...", 'pending');

    // 1.5초 딜레이 (서버 통신 흉내)
    setTimeout(() => {
      setIsLocked(targetState);
      setIsProcessing(false);
      addLog(targetState ? "잠금 완료 (Server Confirmed)" : "해제 완료 (Server Confirmed)", targetState ? 'error' : 'success');
      
      if (window.navigator.vibrate) window.navigator.vibrate(targetState ? [50] : [50, 30, 50]); 
    }, 1500);
  };

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    if (window.navigator.vibrate) window.navigator.vibrate(10);
  };

  return (
    <div style={styles.appContainer}>
      <AnimatePresence mode="wait">
        
        {/* =================================================================
            SCENE 1: IoT 서버 접속 (Connecting)
           ================================================================= */}
        {screen === 'connecting' && (
          <motion.div 
            key="connecting"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={styles.fullCenterScreen}
          >
            <div style={{ position: 'relative', width: 100, height: 100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <motion.div 
                animate={{ rotate: 360, scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', border: `4px solid ${THEME.border}`, borderTopColor: THEME.primary }}
              />
              <Cloud size={40} color={THEME.primary} />
            </div>
            
            <div style={{ marginTop: 30, textAlign: 'center' }}>
              <h2 style={{ fontSize: 18, fontWeight: 'bold', color: THEME.textMain, marginBottom: 8 }}>
                {connectStep === 0 && "IoT 클라우드 접속 중..."}
                {connectStep === 1 && "사용자 계정 인증..."}
                {connectStep === 2 && "기기 상태 동기화 완료."}
              </h2>
              <p style={{ fontSize: 12, color: THEME.textSub, fontFamily: 'monospace' }}>
                SERVER: AWS-KR-SEOUL<br/>
                LATENCY: 12ms (Stable)
              </p>
            </div>
          </motion.div>
        )}

        {/* =================================================================
            SCENE 2: 메인 홈 (Remote Control)
           ================================================================= */}
        {screen === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
            style={styles.mainScreen}
          >
            {/* 상단바: 클라우드 상태 표시 */}
            <header style={styles.topHeader}>
              <div style={styles.statusBadge}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: THEME.success, marginRight: 6 }} />
                <span>ONLINE</span>
              </div>
              <div style={{ display: 'flex', gap: 15, alignItems: 'center' }}>
                <Battery size={20} color={THEME.textMain} />
                <Globe size={20} color={THEME.textMain} />
              </div>
            </header>

            {/* 메인 자물쇠 */}
            <div style={styles.lockSection}>
              <div style={{ position: 'relative' }}>
                {!isLocked && !isProcessing && (
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0, 0.2] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    style={styles.pulseRing}
                  />
                )}

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleToggleLock}
                  style={{
                    ...styles.bigLockButton,
                    borderColor: isProcessing ? THEME.border : (isLocked ? THEME.primary : THEME.success),
                    boxShadow: isLocked ? THEME.shadow : `0 0 30px ${THEME.success}30`
                  }}
                >
                  {isProcessing && (
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      style={styles.loadingSpinner}
                    />
                  )}

                  <div style={{ zIndex: 2 }}>
                    {isProcessing ? (
                      <RefreshCw size={50} color={THEME.textSub} />
                    ) : (
                      isLocked ? <Lock size={60} color={THEME.primary} /> : <Unlock size={60} color={THEME.success} />
                    )}
                  </div>
                </motion.button>
              </div>

              <div style={{ textAlign: 'center', marginTop: 30 }}>
                <h1 style={{ fontSize: 26, fontWeight: '800', color: THEME.textMain, marginBottom: 8 }}>
                  {isProcessing ? "원격 제어 중..." : (isLocked ? "잠김 (Locked)" : "열림 (Unlocked)")}
                </h1>
                <p style={{ color: THEME.textSub, fontSize: 14 }}>
                  {isProcessing 
                    ? "서버로 명령을 전송하고 있습니다." 
                    : (isLocked ? "원격 보안 시스템이 활성화되었습니다." : "도어 핸들이 돌출되었습니다.")}
                </p>
              </div>
            </div>

            {/* 하단 메뉴 */}
            <nav style={styles.bottomNav}>
              <MenuCard 
                icon={<History size={22} />} 
                title="출입 기록" 
                desc="클라우드 로그"
                onClick={() => setScreen('logs')} 
              />
              <MenuCard 
                icon={<Smartphone size={22} />} 
                title="기기 연동" 
                desc="IoT 기기 관리"
                onClick={() => setScreen('pairing')} 
              />
              <MenuCard 
                icon={<Settings size={22} />} 
                title="설정" 
                desc="시스템 옵션"
                onClick={() => setScreen('settings')} 
              />
            </nav>
          </motion.div>
        )}

        {/* =================================================================
            SCENE 3: 출입 기록 (Logs)
           ================================================================= */}
        {screen === 'logs' && (
          <SubScreen title="IoT 출입 기록" onBack={() => setScreen('home')}>
            <div style={styles.scrollArea}>
              {logs.map((log) => (
                <motion.div 
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  style={styles.logItem}
                >
                  <div style={styles.logIcon}>
                    {log.type === 'error' ? <Lock size={16} color={THEME.danger} /> : 
                     log.type === 'success' ? <Unlock size={16} color={THEME.success} /> :
                     <CheckCircle2 size={16} color={THEME.primary} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: '600', color: THEME.textMain }}>{log.event}</p>
                    <p style={{ fontSize: 12, color: THEME.textSub }}>{log.time}</p>
                  </div>
                </motion.div>
              ))}
              <div style={{ height: 40 }} />
            </div>
          </SubScreen>
        )}

        {/* =================================================================
            SCENE 4: 기기 연동 (IoT Pairing) - 텍스트 전면 수정
           ================================================================= */}
        {screen === 'pairing' && (
          <SubScreen title="IoT 기기 연동" onBack={() => setScreen('home')}>
            <div style={styles.scrollArea}>
              <div style={styles.pairingContainer}>
                
                {/* 레이더 파동 */}
                <div style={styles.radarContainer}>
                  <motion.div 
                    animate={{ scale: [0.8, 1.5], opacity: [0.6, 0] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeOut" }}
                    style={styles.radarWave}
                  />
                  <motion.div 
                    animate={{ scale: [0.8, 1.5], opacity: [0.6, 0] }}
                    transition={{ repeat: Infinity, duration: 3, delay: 1, ease: "easeOut" }}
                    style={styles.radarWave}
                  />
                  <div style={styles.radarCenter}>
                    <Globe size={32} color="white" />
                  </div>
                </div>

                <h2 style={{ fontSize: 20, fontWeight: 'bold', marginTop: 30, color: THEME.textMain }}>My_Home_DoorLock</h2>
                <p style={{ color: THEME.success, fontWeight: '600', marginTop: 5, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Globe size={14} /> 원격 연결됨 (5G/Wi-Fi)
                </p>

                <div style={styles.deviceInfoCard}>
                  <InfoRow label="기기 ID" value="IoT-DL-2026X" />
                  <InfoRow label="네트워크" value="Wi-Fi 6 (5GHz)" />
                  <InfoRow label="신호 감도" value="Excellent" />
                  <InfoRow label="펌웨어" value="v3.0.1 (Cloud)" />
                </div>

                <motion.button whileTap={{ scale: 0.95 }} style={styles.reconnectBtn} onClick={() => addLog("네트워크 재동기화 수행됨")}>
                  <RefreshCw size={16} style={{ marginRight: 8 }} />
                  서버 동기화
                </motion.button>
              </div>
            </div>
          </SubScreen>
        )}

        {/* =================================================================
            SCENE 5: 시스템 설정 (Settings)
           ================================================================= */}
        {screen === 'settings' && (
          <SubScreen title="시스템 설정" onBack={() => setScreen('home')}>
            <div style={styles.scrollArea}>
              <div style={{ padding: 20 }}>
                {/* 보안 설정 */}
                <div style={styles.settingSection}>
                  <h3 style={styles.sectionTitle}>보안 설정</h3>
                  <ToggleItem 
                    icon={<Lock size={18} />}
                    label="자동 잠금 (Auto-Lock)" 
                    desc="문이 닫히면 3초 후 자동으로 잠급니다."
                    isOn={settings.autoLock} 
                    onToggle={() => toggleSetting('autoLock')} 
                  />
                  <ToggleItem 
                    icon={<ShieldCheck size={18} />}
                    label="침입 탐지 센서" 
                    desc="강제 개폐 시 앱으로 경보를 보냅니다."
                    isOn={settings.sensor} 
                    onToggle={() => toggleSetting('sensor')} 
                  />
                </div>

                {/* 알림 및 소리 */}
                <div style={styles.settingSection}>
                  <h3 style={styles.sectionTitle}>알림 및 소리</h3>
                  <ToggleItem 
                    icon={<Volume2 size={18} />}
                    label="작동음" 
                    desc="잠금/해제 시 효과음을 재생합니다."
                    isOn={settings.sound} 
                    onToggle={() => toggleSetting('sound')} 
                  />
                  <ToggleItem 
                    icon={<Bell size={18} />}
                    label="원격 푸시 알림" 
                    desc="외부에서 문이 열리면 알림을 받습니다."
                    isOn={settings.push} 
                    onToggle={() => toggleSetting('push')} 
                  />
                  <ToggleItem 
                    icon={<Zap size={18} />}
                    label="진동 피드백" 
                    desc="버튼 조작 시 진동을 느낍니다."
                    isOn={settings.vibration} 
                    onToggle={() => toggleSetting('vibration')} 
                  />
                </div>

                {/* 일반 설정 */}
                <div style={styles.settingSection}>
                  <h3 style={styles.sectionTitle}>디스플레이</h3>
                  <ToggleItem 
                    icon={<Moon size={18} />}
                    label="야간 모드" 
                    desc="어두운 곳에서 눈부심을 방지합니다."
                    isOn={settings.nightMode} 
                    onToggle={() => toggleSetting('nightMode')} 
                  />
                </div>

                {/* 정보 카드 */}
                <div style={{ marginTop: 20, padding: 20, backgroundColor: 'white', borderRadius: 12, border: `1px solid ${THEME.border}`, display: 'flex', alignItems: 'center', gap: 15 }}>
                  <Info size={24} color={THEME.textSub} />
                  <div>
                    <p style={{ fontWeight: 'bold', fontSize: 14 }}>App Version 2.1.0</p>
                    <p style={{ fontSize: 12, color: THEME.textSub }}>IoT Smart Control System</p>
                  </div>
                </div>

                <div style={{ height: 40 }} />
              </div>
            </div>
          </SubScreen>
        )}

      </AnimatePresence>
    </div>
  );
}

// ==========================================================================
// Sub Components & Styles (그대로 유지)
// ==========================================================================

const SubScreen = ({ title, onBack, children }) => (
  <motion.div 
    initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
    transition={{ type: "spring", stiffness: 300, damping: 30 }}
    style={styles.subScreenContainer}
  >
    <div style={styles.header}>
      <button onClick={onBack} style={styles.iconBtn}><ChevronLeft size={24} color={THEME.textMain}/></button>
      <span style={styles.headerTitle}>{title}</span>
      <div style={{ width: 24 }} />
    </div>
    {children}
  </motion.div>
);

const MenuCard = ({ icon, title, desc, onClick }) => (
  <motion.button whileTap={{ scale: 0.95 }} onClick={onClick} style={styles.menuCard}>
    <div style={styles.menuIconCircle}>{icon}</div>
    <div style={{ textAlign: 'left' }}>
      <p style={styles.menuTitle}>{title}</p>
      <p style={styles.menuDesc}>{desc}</p>
    </div>
  </motion.button>
);

const ToggleItem = ({ icon, label, desc, isOn, onToggle }) => (
  <div style={styles.toggleRow}>
    <div style={{ marginRight: 15, color: THEME.textSub }}>{icon}</div>
    <div style={{ flex: 1, paddingRight: 10 }}>
      <p style={{ fontSize: 15, fontWeight: '600', color: THEME.textMain }}>{label}</p>
      <p style={{ fontSize: 12, color: THEME.textSub, marginTop: 2 }}>{desc}</p>
    </div>
    <motion.div 
      onClick={onToggle}
      style={{ 
        ...styles.toggleTrack, 
        backgroundColor: isOn ? THEME.primary : '#E5E7EB',
        justifyContent: isOn ? 'flex-end' : 'flex-start'
      }}
    >
      <motion.div 
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        style={styles.toggleKnob} 
      />
    </motion.div>
  </div>
);

const InfoRow = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px solid ${THEME.border}` }}>
    <span style={{ color: THEME.textSub, fontSize: 14 }}>{label}</span>
    <span style={{ color: THEME.textMain, fontWeight: '600', fontSize: 14 }}>{value}</span>
  </div>
);

function generateDummyLogs() {
  const actions = ["원격 해제 명령 수신", "도어락 잠금 완료", "가족 구성원 출입", "IoT 서버 동기화"];
  const types = ["success", "error", "info", "info"];
  const list = [];
  for (let i = 0; i < 20; i++) {
    list.push({
      id: i,
      time: `2026-01-27 14:${59 - i}:00`,
      event: actions[i % 4],
      type: types[i % 4]
    });
  }
  return list;
}

const styles = {
  appContainer: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: THEME.bg,
    color: THEME.textMain,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    overflow: 'hidden'
  },
  fullCenterScreen: {
    width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.bg,
    zIndex: 50
  },
  mainScreen: {
    width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
    position: 'absolute', backgroundColor: THEME.bg
  },
  subScreenContainer: {
    width: '100%', height: '100%', position: 'absolute', 
    backgroundColor: '#F9FAFB', zIndex: 20, display: 'flex', flexDirection: 'column'
  },
  scrollArea: { 
    flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' 
  },
  topHeader: {
    padding: '50px 24px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
  },
  statusBadge: {
    display: 'flex', alignItems: 'center', backgroundColor: 'rgba(16, 185, 129, 0.1)', 
    padding: '6px 12px', borderRadius: 20, color: THEME.success, fontWeight: '700', fontSize: 12
  },
  lockSection: {
    flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'
  },
  bigLockButton: {
    width: 220, height: 220, borderRadius: '50%',
    backgroundColor: 'white', border: '4px solid',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    cursor: 'pointer', position: 'relative', outline: 'none'
  },
  pulseRing: {
    position: 'absolute', top: -20, left: -20, right: -20, bottom: -20,
    borderRadius: '50%', border: `2px solid ${THEME.success}`, zIndex: 0
  },
  loadingSpinner: {
    position: 'absolute', top: -5, left: -5, right: -5, bottom: -5,
    borderRadius: '50%', border: `4px solid transparent`,
    borderTopColor: THEME.primary, borderRightColor: THEME.primary,
    zIndex: 1
  },
  bottomNav: {
    padding: '0 20px 40px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12
  },
  menuCard: {
    backgroundColor: 'white', border: 'none', borderRadius: 16, padding: '16px 12px',
    display: 'flex', flexDirection: 'column', gap: 10,
    boxShadow: THEME.shadow, cursor: 'pointer', alignItems: 'center'
  },
  menuIconCircle: {
    width: 40, height: 40, borderRadius: '50%', backgroundColor: '#EFF6FF',
    display: 'flex', justifyContent: 'center', alignItems: 'center', color: THEME.primary
  },
  menuTitle: { fontSize: 13, fontWeight: 'bold', color: THEME.textMain },
  menuDesc: { fontSize: 11, color: THEME.textSub },
  header: {
    padding: '50px 20px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'white', borderBottom: `1px solid ${THEME.border}`, flexShrink: 0
  },
  iconBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: THEME.textMain },
  logItem: {
    backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12,
    display: 'flex', alignItems: 'center', gap: 15, margin: '12px 20px 0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)', border: `1px solid ${THEME.border}`
  },
  logIcon: {
    width: 32, height: 32, borderRadius: 8, backgroundColor: '#F3F4F6',
    display: 'flex', justifyContent: 'center', alignItems: 'center'
  },
  pairingContainer: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 30
  },
  radarContainer: {
    width: 120, height: 120, position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center',
    marginBottom: 10
  },
  radarWave: {
    position: 'absolute', width: '100%', height: '100%', borderRadius: '50%',
    backgroundColor: THEME.primary, zIndex: 0
  },
  radarCenter: {
    width: 60, height: 60, borderRadius: '50%', backgroundColor: THEME.primary,
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1,
    boxShadow: THEME.glow
  },
  deviceInfoCard: {
    width: '100%', backgroundColor: 'white', padding: 20, borderRadius: 16,
    marginTop: 30, marginBottom: 30, boxShadow: THEME.shadow
  },
  reconnectBtn: {
    width: '100%', padding: 16, backgroundColor: THEME.textMain, color: 'white',
    border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 'bold',
    display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer'
  },
  settingSection: { marginBottom: 30 },
  sectionTitle: { fontSize: 13, fontWeight: 'bold', color: THEME.textSub, marginBottom: 10, paddingLeft: 5 },
  toggleRow: {
    display: 'flex', alignItems: 'center', backgroundColor: 'white', padding: 16,
    borderRadius: 12, marginBottom: 10, border: `1px solid ${THEME.border}`,
    boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
  },
  toggleTrack: {
    width: 48, height: 28, borderRadius: 14, padding: 2, display: 'flex', cursor: 'pointer'
  },
  toggleKnob: {
    width: 24, height: 24, borderRadius: '50%', backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
  }
};