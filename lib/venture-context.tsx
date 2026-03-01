/**
 * Venture context provider for managing app state
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Venture, IPAsset } from './types';
import * as Storage from './storage';

interface VentureContextType {
  ventures: Venture[];
  ipAssets: IPAsset[];
  loading: boolean;
  addVenture: (venture: Venture) => Promise<void>;
  updateVenture: (venture: Venture) => Promise<void>;
  deleteVenture: (id: string) => Promise<void>;
  getVenture: (id: string) => Venture | undefined;
  addIPAsset: (asset: IPAsset) => Promise<void>;
  updateIPAsset: (asset: IPAsset) => Promise<void>;
  deleteIPAsset: (id: string) => Promise<void>;
  getIPAsset: (id: string) => IPAsset | undefined;
  getVentureIPAssets: (ventureId: string) => IPAsset[];
  refreshData: () => Promise<void>;
}

const VentureContext = createContext<VentureContextType | undefined>(undefined);

export function VentureProvider({ children }: { children: React.ReactNode }) {
  const [ventures, setVentures] = useState<Venture[]>([]);
  const [ipAssets, setIPAssets] = useState<IPAsset[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize storage and load data
  useEffect(() => {
    const init = async () => {
      try {
        await Storage.initializeStorage();
        const [venturesData, assetsData] = await Promise.all([
          Storage.getVentures(),
          Storage.getIPAssets(),
        ]);
        setVentures(venturesData);
        setIPAssets(assetsData);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [venturesData, assetsData] = await Promise.all([
        Storage.getVentures(),
        Storage.getIPAssets(),
      ]);
      setVentures(venturesData);
      setIPAssets(assetsData);
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  }, []);

  const addVenture = useCallback(
    async (venture: Venture) => {
      await Storage.saveVenture(venture);
      await refreshData();
    },
    [refreshData]
  );

  const updateVenture = useCallback(
    async (venture: Venture) => {
      await Storage.saveVenture(venture);
      await refreshData();
    },
    [refreshData]
  );

  const deleteVenture = useCallback(
    async (id: string) => {
      await Storage.deleteVenture(id);
      await refreshData();
    },
    [refreshData]
  );

  const getVenture = useCallback(
    (id: string) => ventures.find((v) => v.id === id),
    [ventures]
  );

  const addIPAsset = useCallback(
    async (asset: IPAsset) => {
      await Storage.saveIPAsset(asset);
      await refreshData();
    },
    [refreshData]
  );

  const updateIPAsset = useCallback(
    async (asset: IPAsset) => {
      await Storage.saveIPAsset(asset);
      await refreshData();
    },
    [refreshData]
  );

  const deleteIPAsset = useCallback(
    async (id: string) => {
      await Storage.deleteIPAsset(id);
      await refreshData();
    },
    [refreshData]
  );

  const getIPAsset = useCallback(
    (id: string) => ipAssets.find((a) => a.id === id),
    [ipAssets]
  );

  const getVentureIPAssets = useCallback(
    (ventureId: string) => ipAssets.filter((asset) => asset.ventureId === ventureId),
    [ipAssets]
  );

  const value: VentureContextType = {
    ventures,
    ipAssets,
    loading,
    addVenture,
    updateVenture,
    deleteVenture,
    getVenture,
    addIPAsset,
    updateIPAsset,
    deleteIPAsset,
    getIPAsset,
    getVentureIPAssets,
    refreshData,
  };

  return <VentureContext.Provider value={value}>{children}</VentureContext.Provider>;
}

export function useVentures() {
  const context = useContext(VentureContext);
  if (!context) {
    throw new Error('useVentures must be used within VentureProvider');
  }
  return context;
}
