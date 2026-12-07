import type { ClusterMetricsMap, IndonesiaGeoJson, ProvinceRecord } from '../types/research';

// Maps uppercase GeoJSON province names (34/34 historical provinces) to PROVINCE_DATA keys
export const GEOJSON_MAP: Record<string, string> = {
  ACEH: 'Aceh',
  'DI. ACEH': 'Aceh',
  BALI: 'Bali',
  'BANGKA BELITUNG': 'Bangka Belitung',
  'KEPULAUAN BANGKA BELITUNG': 'Bangka Belitung',
  BANTEN: 'Banten',
  PROBANTEN: 'Banten',
  BENGKULU: 'Bengkulu',
  'DAERAH ISTIMEWA YOGYAKARTA': 'DI Yogyakarta',
  DIY: 'DI Yogyakarta',
  'DKI JAKARTA': 'DKI Jakarta',
  'JAKARTA RAYA': 'DKI Jakarta',
  GORONTALO: 'Gorontalo',
  JAMBI: 'Jambi',
  'JAWA BARAT': 'Jawa Barat',
  'JAWA TENGAH': 'Jawa Tengah',
  'JAWA TIMUR': 'Jawa Timur',
  'KALIMANTAN BARAT': 'Kalimantan Barat',
  'KALIMANTAN SELATAN': 'Kalimantan Selatan',
  'KALIMANTAN TENGAH': 'Kalimantan Tengah',
  'KALIMANTAN TIMUR': 'Kalimantan Timur',
  'KALIMANTAN UTARA': 'Kalimantan Utara',
  'KEPULAUAN RIAU': 'Kepulauan Riau',
  LAMPUNG: 'Lampung',
  MALUKU: 'Maluku',
  'MALUKU UTARA': 'Maluku Utara',
  'NUSA TENGGARA BARAT': 'Nusa Tenggara Barat',
  'NUSATENGGARA BARAT': 'Nusa Tenggara Barat',
  'NUSA TENGGARA TIMUR': 'Nusa Tenggara Timur',
  PAPUA: 'Papua',
  'IRIAN JAYA TIMUR': 'Papua',
  'IRIAN JAYA TENGAH': 'Papua',
  'PAPUA BARAT': 'Papua Barat',
  'IRIAN JAYA BARAT': 'Papua Barat',
  RIAU: 'Riau',
  'SULAWESI BARAT': 'Sulawesi Barat',
  'SULAWESI SELATAN': 'Sulawesi Selatan',
  'SULAWESI TENGAH': 'Sulawesi Tengah',
  'SULAWESI TENGGARA': 'Sulawesi Tenggara',
  'SULAWESI UTARA': 'Sulawesi Utara',
  'SUMATERA BARAT': 'Sumatera Barat',
  'SUMATERA SELATAN': 'Sumatera Selatan',
  'SUMATERA UTARA': 'Sumatera Utara',
};

export interface RegionalBundle {
  provinces: ProvinceRecord[];
  clusterMetrics: ClusterMetricsMap;
  geoJson: IndonesiaGeoJson;
}

let regionalPromise: Promise<RegionalBundle> | null = null;

function resolveAsset(relPath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}${relPath.replace(/^\/+/, '')}`;
}

function parseConstAssignment<T>(source: string, varName: string): T {
  const fn = new Function(`${source}\nreturn ${varName};`);
  return fn() as T;
}

export async function loadRegionalBundle(): Promise<RegionalBundle> {
  if (!regionalPromise) {
    regionalPromise = (async () => {
      const [provRes, clusterRes, geoRes] = await Promise.all([
        fetch(resolveAsset('province_data.js')),
        fetch(resolveAsset('cluster_profiles.js')),
        fetch(resolveAsset('indonesia-34.json')),
      ]);
      if (!provRes.ok || !clusterRes.ok || !geoRes.ok) {
        throw new Error('Failed to load regional data assets');
      }
      const [provText, clusterText, geoJson] = await Promise.all([
        provRes.text(),
        clusterRes.text(),
        geoRes.json() as Promise<IndonesiaGeoJson>,
      ]);
      return {
        provinces: parseConstAssignment<ProvinceRecord[]>(provText, 'PROVINCE_DATA'),
        clusterMetrics: parseConstAssignment<ClusterMetricsMap>(clusterText, 'CLUSTER_METRICS'),
        geoJson,
      };
    })().catch((err) => {
      regionalPromise = null;
      throw err;
    });
  }
  return regionalPromise;
}

export function matchProvinceFromGeoJson(
  rawName: string,
  provinces: ProvinceRecord[]
): ProvinceRecord | undefined {
  const key = GEOJSON_MAP[rawName.trim().toUpperCase()] ?? rawName.trim();
  const lower = key.toLowerCase();
  return provinces.find(
    (p) => p.Provinsi.toLowerCase() === lower || p.Provinsi_Map.toLowerCase() === lower
  );
}
