import globalData from '../allCountriesGeojson.json'; 
import { s2t } from 'chinese-s2t';

export interface Destination {
  id: string;
  name: string;
  enName: string;
  region: string;
  type: '國家' | '城市';
}

export const getFlatDestinations = (): Destination[] => {
  const list: Destination[] = [];
  if (!globalData || !globalData.features) return list;

  let globalCounter = 0;
  globalData.features.forEach((feature: any) => {
    const countryCName = s2t(feature.properties?.cname || feature.properties?.name || '');
    const countryEName = feature.properties?.name || '';

    globalCounter++;
    list.push({
      id: `dest-${globalCounter}`,
      name: countryCName,
      enName: countryEName,
      region: s2t(feature.properties?.region || '全球'),
      type: '國家'
    });

    if (feature.properties?.cities && Array.isArray(feature.properties.cities)) {
      feature.properties.cities.forEach((city: any) => {
        globalCounter++;
        list.push({
          id: `dest-${globalCounter}`,
          name: s2t(city.cname || city.name || ''),
          enName: city.name || '',
          region: countryCName,
          type: '城市'
        });
      });
    }
  });

  return list;
};