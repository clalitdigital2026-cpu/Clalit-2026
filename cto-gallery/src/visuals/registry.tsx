import { ReactNode } from 'react';
import type { Chapter, VisualKey } from '../data/products';
import { VizMode } from './common';
import { NexusViz } from './NexusViz';
import { GatewayViz } from './GatewayViz';
import { AgentsViz } from './AgentsViz';
import { CloudViz } from './CloudViz';
import { IdentityViz } from './IdentityViz';
import { XrayViz } from './XrayViz';
import { OrbitViz, PendingViz } from './MiscViz';
import { CureCardViz } from './CureViz';
import { NeteeraCardViz } from './NeteeraViz';
import { SmartImage } from '../components/SmartImage';
import { VideoSlot } from '../components/VideoSlot';
import { CureGazeDemo, CureIntro, CureJourney, CureStats } from '../chapters/CureChapters';
import { HealthGateSim, NeteeraContactless, NeteeraFlow, NeteeraTech } from '../chapters/NeteeraChapters';
import { ZenzapCard, ZenzapChat, ZenzapRecord, ZenzapTasks } from '../chapters/ZenzapChapters';
import { MondayBoard, MondayCard, MondayNumbers, MondayTable, MondayVectors } from '../chapters/MondayChapters';
import { StarlinkPhotos, StarlinkScene, StarlinkSky, StarlinkVoices, StarlinkWhere } from '../chapters/StarlinkChapters';

/** Maps a visual key from the content file to the component that draws it. */
export function renderVisual(key: VisualKey, mode: VizMode, chapter?: Chapter): ReactNode {
  switch (key) {
    case 'nexus':
      return <NexusViz mode={mode} />;
    case 'gateway':
      return <GatewayViz mode={mode} />;
    case 'gateway-agents':
      return <GatewayViz mode={mode} agents />;
    case 'agents':
      return <AgentsViz mode={mode} />;
    case 'cloud':
      return <CloudViz mode={mode} />;
    case 'identity':
      return <IdentityViz mode={mode} />;
    case 'xray':
      return <XrayViz mode={mode} />;
    case 'xray-interactive':
      return <XrayViz mode={mode} interactive />;
    case 'orbit':
      return <OrbitViz mode={mode} />;
    case 'pending':
      return <PendingViz mode={mode} />;
    case 'video':
      return <VideoSlot videoKey={chapter?.video} title={chapter?.title ?? ''} />;
    case 'cure-card':
      return <SmartImage mediaKey="curesight/card" alt="CureSight" fallback={<CureCardViz mode={mode} />} tag={false} />;
    case 'neteera-card':
      return <SmartImage mediaKey="neteera/card" alt="Neteera" fallback={<NeteeraCardViz mode={mode} />} tag={false} />;
    case 'cure-intro':
      return <CureIntro />;
    case 'cure-gaze':
      return <CureGazeDemo />;
    case 'cure-stats':
      return <CureStats />;
    case 'cure-journey':
      return <CureJourney />;
    case 'neteera-contactless':
      return <NeteeraContactless />;
    case 'neteera-tech':
      return <NeteeraTech />;
    case 'neteera-healthgate':
      return <HealthGateSim />;
    case 'neteera-flow':
      return <NeteeraFlow />;
    case 'starlink-card':
      return <StarlinkScene compact />;
    case 'starlink-sky':
      return <StarlinkSky />;
    case 'starlink-where':
      return <StarlinkWhere />;
    case 'starlink-photos':
      return <StarlinkPhotos />;
    case 'starlink-voices':
      return <StarlinkVoices />;
    case 'zen-card':
      return <ZenzapCard />;
    case 'zen-chat':
      return <ZenzapChat />;
    case 'zen-record':
      return <ZenzapRecord />;
    case 'zen-tasks':
      return <ZenzapTasks />;
    case 'md-card':
      return <MondayCard />;
    case 'md-board':
      return <MondayBoard />;
    case 'md-numbers':
      return <MondayNumbers />;
    case 'md-vectors':
      return <MondayVectors />;
    case 'md-table':
      return <MondayTable />;
    default:
      return <PendingViz mode={mode} />;
  }
}
