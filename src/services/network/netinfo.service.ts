import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

export interface NetworkStatusSnapshot {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  connectionType: NetInfoState['type'];
}

export function isOnlineFromState(state: NetInfoState): boolean {
  if (state.isConnected === false) {
    return false;
  }
  if (state.isInternetReachable === false) {
    return false;
  }
  return Boolean(state.isConnected ?? true);
}

export function toNetworkSnapshot(state: NetInfoState): NetworkStatusSnapshot {
  return {
    isConnected: Boolean(state.isConnected ?? true),
    isInternetReachable: state.isInternetReachable,
    connectionType: state.type,
  };
}

export const netInfoService = {
  async getCurrentStatus(): Promise<NetworkStatusSnapshot> {
    const state = await NetInfo.fetch();
    return toNetworkSnapshot(state);
  },

  subscribe(listener: (snapshot: NetworkStatusSnapshot, raw: NetInfoState) => void): () => void {
    return NetInfo.addEventListener((state) => {
      listener(toNetworkSnapshot(state), state);
    });
  },
};
