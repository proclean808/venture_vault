/**
 * AsyncStorage service for persisting ventures and IP assets
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Venture, IPAsset, AppState } from './types';

const VENTURES_KEY = '@venture_vault:ventures';
const IP_ASSETS_KEY = '@venture_vault:ip_assets';

/**
 * Initialize app state with empty arrays if not exists
 */
export async function initializeStorage(): Promise<void> {
  try {
    const ventures = await AsyncStorage.getItem(VENTURES_KEY);
    if (!ventures) {
      await AsyncStorage.setItem(VENTURES_KEY, JSON.stringify([]));
    }

    const ipAssets = await AsyncStorage.getItem(IP_ASSETS_KEY);
    if (!ipAssets) {
      await AsyncStorage.setItem(IP_ASSETS_KEY, JSON.stringify([]));
    }
  } catch (error) {
    console.error('Failed to initialize storage:', error);
  }
}

/**
 * Get all ventures
 */
export async function getVentures(): Promise<Venture[]> {
  try {
    const data = await AsyncStorage.getItem(VENTURES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get ventures:', error);
    return [];
  }
}

/**
 * Get a single venture by ID
 */
export async function getVenture(id: string): Promise<Venture | null> {
  try {
    const ventures = await getVentures();
    return ventures.find((v) => v.id === id) || null;
  } catch (error) {
    console.error('Failed to get venture:', error);
    return null;
  }
}

/**
 * Save or update a venture
 */
export async function saveVenture(venture: Venture): Promise<void> {
  try {
    const ventures = await getVentures();
    const index = ventures.findIndex((v) => v.id === venture.id);

    if (index >= 0) {
      ventures[index] = { ...venture, updatedAt: Date.now() };
    } else {
      ventures.push({ ...venture, createdAt: Date.now(), updatedAt: Date.now() });
    }

    await AsyncStorage.setItem(VENTURES_KEY, JSON.stringify(ventures));
  } catch (error) {
    console.error('Failed to save venture:', error);
  }
}

/**
 * Delete a venture
 */
export async function deleteVenture(id: string): Promise<void> {
  try {
    const ventures = await getVentures();
    const filtered = ventures.filter((v) => v.id !== id);
    await AsyncStorage.setItem(VENTURES_KEY, JSON.stringify(filtered));

    // Also delete associated IP assets
    const ipAssets = await getIPAssets();
    const filteredAssets = ipAssets.filter((asset) => asset.ventureId !== id);
    await AsyncStorage.setItem(IP_ASSETS_KEY, JSON.stringify(filteredAssets));
  } catch (error) {
    console.error('Failed to delete venture:', error);
  }
}

/**
 * Get all IP assets
 */
export async function getIPAssets(): Promise<IPAsset[]> {
  try {
    const data = await AsyncStorage.getItem(IP_ASSETS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get IP assets:', error);
    return [];
  }
}

/**
 * Get IP assets for a specific venture
 */
export async function getVentureIPAssets(ventureId: string): Promise<IPAsset[]> {
  try {
    const assets = await getIPAssets();
    return assets.filter((asset) => asset.ventureId === ventureId);
  } catch (error) {
    console.error('Failed to get venture IP assets:', error);
    return [];
  }
}

/**
 * Get a single IP asset by ID
 */
export async function getIPAsset(id: string): Promise<IPAsset | null> {
  try {
    const assets = await getIPAssets();
    return assets.find((a) => a.id === id) || null;
  } catch (error) {
    console.error('Failed to get IP asset:', error);
    return null;
  }
}

/**
 * Save or update an IP asset
 */
export async function saveIPAsset(asset: IPAsset): Promise<void> {
  try {
    const assets = await getIPAssets();
    const index = assets.findIndex((a) => a.id === asset.id);

    if (index >= 0) {
      assets[index] = { ...asset, updatedAt: Date.now() };
    } else {
      assets.push({ ...asset, createdAt: Date.now(), updatedAt: Date.now() });
    }

    await AsyncStorage.setItem(IP_ASSETS_KEY, JSON.stringify(assets));

    // Update venture's ipAssetIds
    const venture = await getVenture(asset.ventureId);
    if (venture) {
      if (!venture.ipAssetIds.includes(asset.id)) {
        venture.ipAssetIds.push(asset.id);
      }
      await saveVenture(venture);
    }
  } catch (error) {
    console.error('Failed to save IP asset:', error);
  }
}

/**
 * Delete an IP asset
 */
export async function deleteIPAsset(id: string): Promise<void> {
  try {
    const assets = await getIPAssets();
    const asset = assets.find((a) => a.id === id);
    const filtered = assets.filter((a) => a.id !== id);
    await AsyncStorage.setItem(IP_ASSETS_KEY, JSON.stringify(filtered));

    // Update venture's ipAssetIds
    if (asset) {
      const venture = await getVenture(asset.ventureId);
      if (venture) {
        venture.ipAssetIds = venture.ipAssetIds.filter((assetId) => assetId !== id);
        await saveVenture(venture);
      }
    }
  } catch (error) {
    console.error('Failed to delete IP asset:', error);
  }
}

/**
 * Export all app data
 */
export async function exportAppData(): Promise<AppState> {
  try {
    const ventures = await getVentures();
    const ipAssets = await getIPAssets();
    return {
      ventures,
      ipAssets,
      lastUpdated: Date.now(),
    };
  } catch (error) {
    console.error('Failed to export app data:', error);
    return {
      ventures: [],
      ipAssets: [],
      lastUpdated: Date.now(),
    };
  }
}

/**
 * Import app data (overwrites existing data)
 */
export async function importAppData(data: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(VENTURES_KEY, JSON.stringify(data.ventures));
    await AsyncStorage.setItem(IP_ASSETS_KEY, JSON.stringify(data.ipAssets));
  } catch (error) {
    console.error('Failed to import app data:', error);
  }
}

/**
 * Clear all data
 */
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(VENTURES_KEY);
    await AsyncStorage.removeItem(IP_ASSETS_KEY);
  } catch (error) {
    console.error('Failed to clear data:', error);
  }
}
