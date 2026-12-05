import React, { Suspense, lazy } from 'react';
import { useGameStore } from '../../systems/gameState';

const HomeScene = lazy(() =>
  import('../scenes/HomeScene').then((m) => ({ default: m.HomeScene }))
);
const ChudiBazarScene = lazy(() =>
  import('../scenes/ChudiBazarScene').then((m) => ({ default: m.ChudiBazarScene }))
);
const MetroJourneyScene = lazy(() =>
  import('../scenes/MetroJourneyScene').then((m) => ({ default: m.MetroJourneyScene }))
);
const BikeRideScene = lazy(() =>
  import('../scenes/BikeRideScene').then((m) => ({ default: m.BikeRideScene }))
);
const OfficeBuildingScene = lazy(() =>
  import('../scenes/OfficeBuildingScene').then((m) => ({ default: m.OfficeBuildingScene }))
);

export const SceneManager: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const workMode = useGameStore((s) => s.workMode);

  const renderScene = () => {
    if (stage === 'INTRO' || stage === 'APARTMENT_EXPLORE' || stage === 'WFH_HALLWAY') {
      return <HomeScene />;
    }
    if (stage === 'WFO_STREET') {
      return <ChudiBazarScene />;
    }
    if (
      stage === 'WFO_METRO_CONCOURSE' ||
      stage === 'WFO_METRO_PLATFORM' ||
      stage === 'WFO_AMEERPET_INTERCHANGE' ||
      stage === 'WFO_BLUE_LINE'
    ) {
      return <MetroJourneyScene />;
    }
    if (stage === 'WFO_BIKE_BOOKING' || stage === 'WFO_BIKE_RIDE') {
      return <BikeRideScene />;
    }
    if (stage === 'WFO_OFFICE_LOBBY' || stage === 'WFO_OFFICE_WORKSPACE') {
      return <OfficeBuildingScene />;
    }
    if (stage === 'PORTFOLIO') {
      return workMode === 'WFO' ? <OfficeBuildingScene /> : <HomeScene />;
    }
    return <HomeScene />;
  };

  return <Suspense fallback={null}>{renderScene()}</Suspense>;
};
