import './style.css';
import { initTabs } from './ui/tabs';
import { initScale } from './ui/scale';
import { mountChassisTab } from './ui/chassis';
import { mountTrainTab } from './ui/train';
import { mountLengthTab } from './ui/length';

initScale();
initTabs();
mountChassisTab();
mountTrainTab();
mountLengthTab();
