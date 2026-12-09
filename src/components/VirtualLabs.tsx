import {
  Lesson0Lab,
  Lesson1Lab,
  Lesson2Lab,
  Lesson3Lab,
  Lesson4Lab,
} from './labs/Module1SecurityAILabs';
import {
  Lesson5Lab,
  Lesson6Lab,
  Lesson7Lab,
  Lesson8Lab,
  Lesson9Lab,
  Lesson10Lab,
} from './labs/Module2CloudMediaLabs';
import {
  Lesson11Lab,
  Lesson12Lab,
  Lesson13Lab,
  Lesson14Lab,
  Lesson15Lab,
  Lesson16Lab,
  Lesson17Lab,
} from './labs/Module3Design3DWebLabs';
import {
  Lesson18Lab,
  Lesson19Lab,
  Lesson20Lab,
  Lesson21Lab,
  Lesson22Lab,
  Lesson23Lab,
} from './labs/Module4CodeMobileLabs';
import {
  Lesson24Lab,
  Lesson25Lab,
  Lesson26Lab,
  Lesson27Lab,
  Lesson28Lab,
  Lesson29Lab,
} from './labs/Module5StartupNetworkLabs';

interface LabProps {
  lessonIndex: number;
  onInteract: () => void;
}

export function hasVirtualLab(lessonIndex: number): boolean {
  return lessonIndex >= 0 && lessonIndex < 30;
}

export function VirtualLab({ lessonIndex, onInteract }: LabProps) {
  switch (lessonIndex) {
    case 0:
      return <Lesson0Lab onInteract={onInteract} />;
    case 1:
      return <Lesson1Lab onInteract={onInteract} />;
    case 2:
      return <Lesson2Lab onInteract={onInteract} />;
    case 3:
      return <Lesson3Lab onInteract={onInteract} />;
    case 4:
      return <Lesson4Lab onInteract={onInteract} />;
    case 5:
      return <Lesson5Lab onInteract={onInteract} />;
    case 6:
      return <Lesson6Lab onInteract={onInteract} />;
    case 7:
      return <Lesson7Lab onInteract={onInteract} />;
    case 8:
      return <Lesson8Lab onInteract={onInteract} />;
    case 9:
      return <Lesson9Lab onInteract={onInteract} />;
    case 10:
      return <Lesson10Lab onInteract={onInteract} />;
    case 11:
      return <Lesson11Lab onInteract={onInteract} />;
    case 12:
      return <Lesson12Lab onInteract={onInteract} />;
    case 13:
      return <Lesson13Lab onInteract={onInteract} />;
    case 14:
      return <Lesson14Lab onInteract={onInteract} />;
    case 15:
      return <Lesson15Lab onInteract={onInteract} />;
    case 16:
      return <Lesson16Lab onInteract={onInteract} />;
    case 17:
      return <Lesson17Lab onInteract={onInteract} />;
    case 18:
      return <Lesson18Lab onInteract={onInteract} />;
    case 19:
      return <Lesson19Lab onInteract={onInteract} />;
    case 20:
      return <Lesson20Lab onInteract={onInteract} />;
    case 21:
      return <Lesson21Lab onInteract={onInteract} />;
    case 22:
      return <Lesson22Lab onInteract={onInteract} />;
    case 23:
      return <Lesson23Lab onInteract={onInteract} />;
    case 24:
      return <Lesson24Lab onInteract={onInteract} />;
    case 25:
      return <Lesson25Lab onInteract={onInteract} />;
    case 26:
      return <Lesson26Lab onInteract={onInteract} />;
    case 27:
      return <Lesson27Lab onInteract={onInteract} />;
    case 28:
      return <Lesson28Lab onInteract={onInteract} />;
    case 29:
      return <Lesson29Lab onInteract={onInteract} />;
    default:
      return null;
  }
}
