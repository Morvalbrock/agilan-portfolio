import { useMemo, type ReactNode } from 'react';
import type { Quality } from '../types/world.types';
import { AchievementPark } from './destinations/AchievementPark';
import { AIInnovationHub } from './destinations/AIInnovationHub';
import { CareerAvenue } from './destinations/CareerAvenue';
import { ContactStation } from './destinations/ContactStation';
import { EducationStreet } from './destinations/EducationStreet';
import { ProjectCity } from './destinations/ProjectCity';
import { SkillsLab } from './destinations/SkillsLab';
import { WelcomeHome } from './destinations/WelcomeHome';
import { EnvironmentProps } from './environment/EnvironmentProps';
import { Lighting } from './environment/Lighting';
import { Road } from './environment/Road';
import { Sky } from './environment/Sky';
import { Terrain } from './environment/Terrain';
import { Trees } from './environment/Trees';
import { Character } from '../character/Character';
import { buildWorldLayout, type WorldLayout } from './worldLayout';

/** Facing yaw at the start: toward the second checkpoint. */
export const START_YAW = Math.atan2(10, -8);

interface Props {
  quality: Quality;
  /** Pass a prebuilt layout when the caller also needs its colliders. */
  layout?: WorldLayout;
  /** Replaces the default waving avatar (e.g. the player). */
  children?: ReactNode;
}

export function WorldScene({ quality, layout: given, children }: Props) {
  const layout = useMemo(() => given ?? buildWorldLayout(quality), [given, quality]);
  return (
    <>
      <Sky />
      <Lighting quality={quality} />
      <Terrain />
      <Road />
      <WelcomeHome />
      <EducationStreet />
      <CareerAvenue />
      <SkillsLab />
      <ProjectCity />
      <AIInnovationHub />
      <AchievementPark />
      <ContactStation />
      {children ?? <Character position={[0, 0]} yaw={START_YAW} initialGesture="wave" />}
      <Trees trees={layout.trees} />
      <EnvironmentProps
        lights={layout.lights}
        benches={layout.benches}
        signposts={layout.signposts}
      />
    </>
  );
}
