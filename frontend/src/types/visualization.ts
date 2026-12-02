// frontend/src/types/visualization.ts

export interface Node {
  id: string;
  label?: string;
  name?: string;
  group?: string | number;
  value?: number;
  count?: number;
  color?: string;
  [key: string]: any;
}

export interface Link {
  source: string | Node;
  target: string | Node;
  value?: number;
  weight?: number;
  [key: string]: any;
}

export interface CoOccurrenceData {
  nodes: Node[];
  links: Link[];
}

export interface Frequency {
  codeName: string;
  count: number;
  codeColor: string;
  percentage: number;
  [key: string]: any;
}

export interface GroupedFrequency {
  parentName: string;
  total: number;
  color: string;
  children: Frequency[];
  [key: string]: any;
}

export interface CodeFrequencyData {
  frequencies: Frequency[];
  groupedFrequencies: GroupedFrequency[];
  [key: string]: any;
}

export interface ChartDataItem {
  name: string;
  value: number;
  color?: string;
  percentage?: number;
  children?: Frequency[];
  [key: string]: any;
}

export interface Series {
  name: string;
  data: any[];
  color?: string;
  [key: string]: any;
}

export interface TimeRange {
  start: string;
  end: string;
  [key: string]: any;
}

export interface TemporalData {
  categories: string[];       // ← rendu obligatoire
  series: Series[];           // ← rendu obligatoire
  timeRange: TimeRange;       // ← rendu obligatoire
  totalAnnotations?: number;
  [key: string]: any;
}

export interface WordCloudData {
  words: Array<{
    text: string;
    value: number;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface ProjectVisualizations {
  codeFrequency?: CodeFrequencyData;
  temporalEvolution?: TemporalData;
  coOccurrence?: CoOccurrenceData;
  wordCloud?: WordCloudData;
  [key: string]: any;
}

export interface UserComparisonData {
  users?: Array<{
    userId: string;
    name?: string;
    count?: number;
    [key: string]: any;
  }>;
  [key: string]: any;
}
