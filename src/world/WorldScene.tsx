import { useMemo } from 'react';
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
import { buildWorldLayout } from './worldLayout';

export function WorldScene({ quality }: { quality: Quality }) {
  const layout = useMemo(() => buildWorldLayout(quality), [quality]);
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
      <Character position={[0, 0]} yaw={Math.atan2(10, -8)} initialGesture="wave" />
      <Trees trees={layout.trees} />
      <EnvironmentProps
        lights={layout.lights}
        benches={layout.benches}
        signposts={layout.signposts}
      />
    </>
  );
}
