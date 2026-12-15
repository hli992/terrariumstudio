'use client'

import { memo } from 'react'
import type { PlaceableModelType } from '@/types/terrarium'
import {
  FittoniaModel,
  IvyModel,
  LargeFernModel,
  PileaModel,
  SmallFernModel,
  SucculentModel,
} from './PlantModels'
import {
  CushionMossModel,
  DriftwoodModel,
  RiverStonesModel,
  SheetMossModel,
  SlateRocksModel,
  SmallBranchesModel,
  SteppingStonesModel,
  WoodlandMushroomsModel,
} from '@/game/decorations/HardscapeModels'
import {
  DartFrogModel,
  IsopodModel,
  SnailModel,
  StagBeetleModel,
} from '@/game/animals/AnimalModels'

interface AssetModelRendererProps {
  modelType: PlaceableModelType
  ghost?: boolean
}

export const AssetModelRenderer = memo(function AssetModelRenderer({
  modelType,
  ghost = false,
}: AssetModelRendererProps) {
  switch (modelType) {
    case 'small-fern':
      return <SmallFernModel ghost={ghost} />
    case 'large-fern':
      return <LargeFernModel ghost={ghost} />
    case 'fittonia':
      return <FittoniaModel ghost={ghost} />
    case 'pilea':
      return <PileaModel ghost={ghost} />
    case 'ivy':
      return <IvyModel ghost={ghost} />
    case 'succulent':
      return <SucculentModel ghost={ghost} />
    case 'cushion-moss':
      return <CushionMossModel ghost={ghost} />
    case 'sheet-moss':
      return <SheetMossModel ghost={ghost} />
    case 'river-stones':
      return <RiverStonesModel ghost={ghost} />
    case 'slate-rocks':
      return <SlateRocksModel ghost={ghost} />
    case 'driftwood':
      return <DriftwoodModel ghost={ghost} />
    case 'small-branches':
      return <SmallBranchesModel ghost={ghost} />
    case 'stepping-stones':
      return <SteppingStonesModel ghost={ghost} />
    case 'woodland-mushrooms':
      return <WoodlandMushroomsModel ghost={ghost} />
    case 'snail':
      return <SnailModel ghost={ghost} />
    case 'dart-frog':
      return <DartFrogModel ghost={ghost} />
    case 'isopod':
      return <IsopodModel ghost={ghost} />
    case 'stag-beetle':
      return <StagBeetleModel ghost={ghost} />
  }
})
