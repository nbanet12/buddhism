interface KakaoRoughmapLanderParams {
  timestamp: string;
  key: string;
  mapWidth: string | number;
  mapHeight: string | number;
}

interface KakaoRoughmapLander {
  render(): void;
}

interface KakaoRoughmapNamespace {
  Lander: new (params: KakaoRoughmapLanderParams) => KakaoRoughmapLander;
}

interface Window {
  daum?: {
    roughmap?: KakaoRoughmapNamespace;
  };
}
