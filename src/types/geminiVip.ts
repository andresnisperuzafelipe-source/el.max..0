export interface HudControlState {
  espOverlay: boolean;
  espLine: boolean;
  espBox: boolean;
  radar: boolean;
  espBoxTia: boolean;
  aimLock: boolean;
  aimSilent: boolean;
  aimLegit: boolean;
  aimMagnet: boolean;
}

export interface CalibrationSettings {
  fovRadius: number;
  overlayOpacity: number;
  lineThickness: number;
}

export type ActiveScreen = 'login' | 'panel';
export type MobileTab = 'controls' | 'preview';
