/**
 * Kakao Maps SDK Global TypeScript Declarations
 */

declare global {
  interface Window {
    kakao?: {
      maps: {
        load: (callback: () => void) => void;
        LatLng: new (lat: number, lng: number) => KakaoLatLng;
        LatLngBounds: new () => KakaoLatLngBounds;
        Map: new (container: HTMLElement, options: KakaoMapOptions) => KakaoMap;
        Marker: new (options: KakaoMarkerOptions) => KakaoMarker;
        MarkerImage: new (src: string, size: KakaoSize, options?: KakaoMarkerImageOptions) => KakaoMarkerImage;
        Size: new (width: number, height: number) => KakaoSize;
        Point: new (x: number, y: number) => KakaoPoint;
        CustomOverlay: new (options: KakaoCustomOverlayOptions) => KakaoCustomOverlay;
        Polyline: new (options: KakaoPolylineOptions) => KakaoPolyline;
        event: {
          addListener: (target: any, type: string, handler: (...args: any[]) => void) => void;
          removeListener: (target: any, type: string, handler: (...args: any[]) => void) => void;
        };
        services?: {
          Places: new () => KakaoPlaces;
          Geocoder: new () => KakaoGeocoder;
          Status: {
            OK: string;
            ZERO_RESULT: string;
            ERROR: string;
          };
        };
      };
    };
  }
}

export interface KakaoLatLng {
  getLat: () => number;
  getLng: () => number;
}

export interface KakaoLatLngBounds {
  extend: (latlng: KakaoLatLng) => void;
  isEmpty: () => boolean;
}

export interface KakaoSize {
  width: number;
  height: number;
}

export interface KakaoPoint {
  x: number;
  y: number;
}

export interface KakaoMarkerImageOptions {
  offset?: KakaoPoint;
  alt?: string;
}

export interface KakaoMarkerImage {
  src: string;
  size: KakaoSize;
  options?: KakaoMarkerImageOptions;
}

export interface KakaoMapOptions {
  center: KakaoLatLng;
  level: number;
  mapTypeId?: any;
}

export interface KakaoMap {
  setCenter: (latlng: KakaoLatLng) => void;
  getCenter: () => KakaoLatLng;
  setLevel: (level: number, options?: { animate?: boolean }) => void;
  getLevel: () => number;
  panTo: (latlng: KakaoLatLng) => void;
  relayout: () => void;
  setBounds: (bounds: KakaoLatLngBounds, paddingTop?: number, paddingRight?: number, paddingBottom?: number, paddingLeft?: number) => void;
  setZoomable: (zoomable: boolean) => void;
  setDraggable: (draggable: boolean) => void;
}

export interface KakaoMarkerOptions {
  map?: KakaoMap | null;
  position: KakaoLatLng;
  title?: string;
  image?: any;
  zIndex?: number;
  clickable?: boolean;
}

export interface KakaoMarker {
  setMap: (map: KakaoMap | null) => void;
  setPosition: (position: KakaoLatLng) => void;
  getPosition: () => KakaoLatLng;
  setZIndex: (zIndex: number) => void;
  setImage: (image: any) => void;
}

export interface KakaoCustomOverlayOptions {
  map?: KakaoMap | null;
  position: KakaoLatLng;
  content: HTMLElement | string;
  xAnchor?: number;
  yAnchor?: number;
  zIndex?: number;
  clickable?: boolean;
}

export interface KakaoCustomOverlay {
  setMap: (map: KakaoMap | null) => void;
  setPosition: (position: KakaoLatLng) => void;
  setContent: (content: HTMLElement | string) => void;
  setVisible: (visible: boolean) => void;
  getVisible: () => boolean;
}

export interface KakaoPolylineOptions {
  map?: KakaoMap | null;
  path: KakaoLatLng[] | KakaoLatLng[][];
  strokeWeight?: number;
  strokeColor?: string;
  strokeOpacity?: number;
  strokeStyle?: string;
  zIndex?: number;
}

export interface KakaoPolyline {
  setMap: (map: KakaoMap | null) => void;
  setPath: (path: KakaoLatLng[]) => void;
  getPath: () => KakaoLatLng[];
  getLength: () => number;
}

export interface KakaoPlaces {
  keywordSearch: (
    keyword: string,
    callback: (result: KakaoPlaceItem[], status: string, pagination: any) => void,
    options?: {
      location?: KakaoLatLng;
      radius?: number;
      bounds?: KakaoLatLngBounds;
      category_group_code?: string;
      page?: number;
      size?: number;
    }
  ) => void;
}

export interface KakaoPlaceItem {
  id: string;
  place_name: string;
  category_name: string;
  category_group_code: string;
  category_group_name: string;
  phone: string;
  address_name: string;
  road_address_name: string;
  x: string; // lng
  y: string; // lat
  place_url: string;
  distance: string;
}

export interface KakaoGeocoder {
  coord2Address: (
    lng: number,
    lat: number,
    callback: (result: any[], status: string) => void
  ) => void;
  addressSearch: (
    addr: string,
    callback: (result: any[], status: string) => void
  ) => void;
}

