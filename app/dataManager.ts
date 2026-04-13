import globalData from '../allCountriesGeojson.json'; 
import { s2t } from 'chinese-s2t'; // 💡 依然保留這個庫備用

export interface Destination {
  id: string;
  zhHans: string; // 💡 存儲原始簡體 (cname)
  enName: string; // 💡 存儲原始英文 (name)
  region: string;
  type: '國家' | '城市' | 'Country' | 'City';
}

export const getFlatDestinations = (): Destination[] => {
  const list: Destination[] = [];
  if (!globalData || !globalData.features) return list;

  let globalCounter = 0;
  globalData.features.forEach((feature: any) => {
    // 國家層級
    const countryZh = feature.properties?.cname || feature.properties?.name || '';
    const countryEn = feature.properties?.name || '';

    globalCounter++;
    list.push({
      id: `dest-${globalCounter}`,
      zhHans: countryZh,
      enName: countryEn,
      region: feature.properties?.region || 'Global',
      type: '國家'
    });

    // 城市層級
    if (feature.properties?.cities && Array.isArray(feature.properties.cities)) {
      feature.properties.cities.forEach((city: any) => {
        globalCounter++;
        list.push({
          id: `dest-${globalCounter}`,
          zhHans: city.cname || city.name || '',
          enName: city.name || '',
          region: countryZh, // 所屬國家名
          type: '城市'
        });
      });
    }
  });

  return list;
};