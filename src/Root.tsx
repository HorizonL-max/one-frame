import React from 'react';
import {Composition} from 'remotion';
import {DEMOS} from './demos/demos';
import {KN_DEMOS} from './demos/keynote';
import {RL_COUNT, RL_DEMOS, ReelGallery} from './demos/reel';
import {KN_DEMO_SECONDS, KeynoteDemo} from './replica/keynote/Demo';
import {RL_DEMO_SECONDS, ReelDemo} from './replica/reel/Demo';
import {ReplicaV3Open} from './replica/ReplicaV3Open';
import {ReplicaV2Case} from './replica/ReplicaV2Case';
import {F001, F001_SECONDS} from './films/f001/Film';
import {F002, F002_SECONDS} from './films/f002/Film';
import {wbFilm} from './wbfilm';

// 片子登记给剪辑工作台：wb.json 只作用于 package.json 里 "wb.composition" 那条片子，其他片子不受影响（见 wbfilm.tsx）
const F001_WB = wbFilm('F001', F001, Math.round(F001_SECONDS * 30));
const F002_WB = wbFilm('F002', F002, Math.round(F002_SECONDS * 30));

export const Root: React.FC = () => (
  <>
    {DEMOS.map((d) => (
      <Composition key={d.id} id={d.id} component={d.comp} durationInFrames={Math.round(d.sec * 30)} fps={30} width={1920} height={1080} />
    ))}
    {/* 同一批预览放进 4:3 画布（1440×1080），用来检查溢出 */}
    {DEMOS.map((d) => (
      <Composition key={'s' + d.id} id={d.id.replace('Demo-', 'Std-')} component={d.comp} durationInFrames={Math.round(d.sec * 30)} fps={30} width={1440} height={1080} />
    ))}
    {/* 发布会白卡（keynote）：版面按 4:3 写死，只登记 1440×1080 */}
    {KN_DEMOS.map((d) => (
      <Composition key={d.id} id={d.id} component={d.comp} durationInFrames={Math.round(d.sec * 30)} fps={30} width={1440} height={1080} />
    ))}
    {/* 斜向胶卷（reel）：版面按 4:3 写死，只登记 1440×1080。Reel-Gallery 每件一帧，出画廊图用 */}
    {RL_DEMOS.map((d) => (
      <Composition key={d.id} id={d.id} component={d.comp} durationInFrames={Math.round(d.sec * 30)} fps={30} width={1440} height={1080} />
    ))}
    <Composition id="Reel-Gallery" component={ReelGallery} durationInFrames={RL_COUNT} fps={30} width={1440} height={1080} />
    <Composition id="Replica-KeynoteDemo" component={KeynoteDemo} durationInFrames={KN_DEMO_SECONDS * 30} fps={30} width={1440} height={1080} />
    <Composition id="Replica-ReelDemo" component={ReelDemo} durationInFrames={Math.round(RL_DEMO_SECONDS * 30)} fps={30} width={1440} height={1080} />
    <Composition id="Replica-V3Open" component={ReplicaV3Open} durationInFrames={35 * 30} fps={30} width={1920} height={1080} />
    <Composition id="Replica-V2Case" component={ReplicaV2Case} durationInFrames={30 * 30} fps={30} width={1920} height={1080} />
    <Composition id="F002" {...F002_WB} fps={30} width={1440} height={1080} />
    <Composition id="F001" {...F001_WB} fps={30} width={1440} height={1080} />
  </>
);
