import React, { useState, useEffect } from 'react';
import { ScreenType, Destination, SafeRoute, ExceptionType, LocationPoint } from './types/navigation';
import { Header } from './components/Header';
import { StartScreen } from './components/StartScreen';
import { HomeScreen } from './components/HomeScreen';
import { MainMapScreen } from './components/MainMapScreen';
import { SearchScreen } from './components/SearchScreen';
import { RiskBriefingScreen } from './components/RiskBriefingScreen';
import { SafeRouteConfirmScreen } from './components/SafeRouteConfirmScreen';
import { VoiceSearchModal } from './components/VoiceSearchModal';
import { NavigationScreen } from './components/NavigationScreen';
import { ArrivalScreen } from './components/ArrivalScreen';
import { EmergencyModal } from './components/EmergencyModal';
import { ExceptionStateModal } from './components/ExceptionStateModal';
import { locationService, UserLocation } from './services/locationService';
import { kakaoMapService } from './services/kakaoMapService';
import { routeService } from './services/routeService';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('start');
  const [userLocation, setUserLocation] = useState<UserLocation>({
    lat: 37.5824,
    lng: 127.0016,
    addressName: '서울특별시 종로구 대학로 156 (혜화동)',
    isRealGps: false,
    status: 'prompt',
  });

  // Unified Location state for Origin & Destination
  const [currentOrigin, setCurrentOrigin] = useState<LocationPoint>({
    id: 'origin-gps',
    name: '종로구 혜화동 (동성고등학교 앞)',
    category: 'current_location',
    categoryLabel: '현재 위치',
    address: '서울특별시 종로구 대학로 156',
    roadAddress: '서울특별시 종로구 대학로 156',
    lat: 37.5824,
    lng: 127.0016,
    isCurrentLocation: true,
  });
  const [isCustomOrigin, setIsCustomOrigin] = useState<boolean>(false);
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [activeSafeRoute, setActiveSafeRoute] = useState<SafeRoute | null>(null);

  // Search Mode & Query
  const [searchMode, setSearchMode] = useState<'destination' | 'origin'>('destination');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Exception State
  const [isVoiceSearchOpen, setIsVoiceSearchOpen] = useState<boolean>(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState<boolean>(false);
  const [activeException, setActiveException] = useState<ExceptionType>('none');

  // Pre-load Kakao SDK & Acquire Real GPS Position
  useEffect(() => {
    // Pre-warm Kakao Maps SDK
    kakaoMapService.loadSdk().catch((err) => {
      console.info('[App] Kakao Map SDK status:', err);
    });

    // Obtain real user location via browser Geolocation API
    locationService.getCurrentPosition().then((loc) => {
      setUserLocation(loc);
      if (!isCustomOrigin) {
        setCurrentOrigin({
          id: 'origin-gps',
          name: loc.addressName || '현재 내 위치',
          category: 'current_location',
          categoryLabel: '현재 위치',
          address: loc.addressName || '현재 내 위치',
          roadAddress: loc.addressName || '현재 내 위치',
          lat: loc.lat,
          lng: loc.lng,
          isCurrentLocation: true,
        });
      }
    });

    // Subscribe to continuous location updates
    const watchId = locationService.watchPosition((loc) => {
      setUserLocation(loc);
      if (!isCustomOrigin) {
        setCurrentOrigin((prev) => ({
          ...prev,
          name: loc.addressName || '현재 내 위치',
          address: loc.addressName || '현재 내 위치',
          roadAddress: loc.addressName || '현재 내 위치',
          lat: loc.lat,
          lng: loc.lng,
          isCurrentLocation: true,
        }));
      }
    });

    return () => {
      if (watchId !== null) {
        locationService.clearWatch(watchId);
      }
    };
  }, [isCustomOrigin]);

  // Recalculate route whenever Origin or Destination changes
  const calculateAndSetRoute = async (origin: LocationPoint, dest: LocationPoint) => {
    try {
      const res = await routeService.getSafeRoute(origin, dest);
      if (res.success && res.safeRoute) {
        setActiveSafeRoute(res.safeRoute);
        return res.safeRoute;
      }
    } catch (err) {
      console.error('[App] Route calculation error:', err);
    }
    return null;
  };

  // Open Origin Search
  const handleOpenOriginSearch = () => {
    setSearchMode('origin');
    setSearchQuery('');
    setCurrentScreen('search');
  };

  // Open Destination Search
  const handleOpenDestinationSearch = () => {
    setSearchMode('destination');
    setSearchQuery('');
    setCurrentScreen('search');
  };

  // Handle Place Selection from Search or Voice Search
  const handleSelectPlace = async (place: LocationPoint) => {
    if (searchMode === 'origin') {
      // User selected a custom origin
      const newOrigin: LocationPoint = {
        ...place,
        category: 'origin',
        categoryLabel: '출발지',
        isCurrentLocation: false,
      };
      setCurrentOrigin(newOrigin);
      setIsCustomOrigin(true);

      if (selectedDestination) {
        // Recalculate route with the newly selected origin
        await calculateAndSetRoute(newOrigin, selectedDestination);
        setCurrentScreen('route-confirm');
      } else {
        setCurrentScreen('home');
      }
    } else {
      // User selected a destination
      setSelectedDestination(place);
      await calculateAndSetRoute(currentOrigin, place);
      setCurrentScreen('route-confirm');
    }
  };

  // Reset Origin back to Current GPS Location
  const handleResetOriginToCurrentGps = async () => {
    const gpsOrigin: LocationPoint = {
      id: 'origin-gps',
      name: userLocation.addressName || '현재 내 위치',
      category: 'current_location',
      categoryLabel: '현재 위치',
      address: userLocation.addressName || '현재 내 위치',
      roadAddress: userLocation.addressName || '현재 내 위치',
      lat: userLocation.lat,
      lng: userLocation.lng,
      isCurrentLocation: true,
    };
    setCurrentOrigin(gpsOrigin);
    setIsCustomOrigin(false);

    if (selectedDestination) {
      await calculateAndSetRoute(gpsOrigin, selectedDestination);
      if (currentScreen === 'search') {
        setCurrentScreen('route-confirm');
      }
    }
  };

  // Swap Origin and Destination
  const handleSwapOriginDestination = async () => {
    if (currentOrigin && selectedDestination) {
      const newOrigin = { ...selectedDestination, isCurrentLocation: false };
      const newDest = { ...currentOrigin };
      setCurrentOrigin(newOrigin);
      setSelectedDestination(newDest);
      setIsCustomOrigin(true);
      await calculateAndSetRoute(newOrigin, newDest);
    }
  };

  // Start real driving navigation
  const handleStartNavigation = (route: SafeRoute) => {
    setActiveSafeRoute(route);
    setCurrentScreen('navigation');
  };

  // Back navigation handling
  const handleBack = () => {
    switch (currentScreen) {
      case 'home-map':
        setCurrentScreen('home');
        break;
      case 'search':
        if (selectedDestination && activeSafeRoute) {
          setCurrentScreen('route-confirm');
        } else {
          setCurrentScreen('home');
        }
        break;
      case 'route-confirm':
        setCurrentScreen('home');
        break;
      case 'risk-briefing':
        setCurrentScreen('route-confirm');
        break;
      case 'navigation':
        setCurrentScreen('home');
        break;
      case 'arrival':
        setSelectedDestination(null);
        setActiveSafeRoute(null);
        setCurrentScreen('home');
        break;
      default:
        setCurrentScreen('home');
        break;
    }
  };

  // Voice Search Result Handler
  const handleVoiceSearchResult = (spokenText: string) => {
    setSearchQuery(spokenText);
    setCurrentScreen('search');
  };

  const currentGpsPoint: LocationPoint = {
    id: 'origin-gps-ref',
    name: userLocation.addressName || '현재 내 위치',
    category: 'current_location',
    categoryLabel: '현재 위치',
    address: userLocation.addressName || '현재 내 위치',
    roadAddress: userLocation.addressName || '현재 내 위치',
    lat: userLocation.lat,
    lng: userLocation.lng,
    isCurrentLocation: true,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Header */}
      <Header
        currentScreen={currentScreen}
        onBack={handleBack}
        onEmergency={() => setIsEmergencyOpen(true)}
      />

      {/* Main Screen Router */}
      <main className="flex-1 w-full max-w-lg mx-auto flex flex-col">
        {currentScreen === 'start' && (
          <StartScreen onStart={() => setCurrentScreen('home')} />
        )}

        {currentScreen === 'home' && (
          <HomeScreen
            onSearchClick={handleOpenDestinationSearch}
            onVoiceSearchClick={() => {
              setSearchMode('destination');
              setIsVoiceSearchOpen(true);
            }}
            onSelectDestination={(dest) => {
              setSearchMode('destination');
              handleSelectPlace(dest);
            }}
            onOpenMapScreen={() => setCurrentScreen('home-map')}
            onOriginClick={handleOpenOriginSearch}
            onResetOriginToCurrentGps={handleResetOriginToCurrentGps}
            isCustomOrigin={isCustomOrigin}
            currentLocationName={currentOrigin.name}
            isGpsActive={userLocation.isRealGps && !isCustomOrigin}
            locationError={userLocation.errorMessage}
          />
        )}

        {currentScreen === 'home-map' && (
          <MainMapScreen
            userLocation={userLocation}
            selectedDestination={selectedDestination}
            initialSafeRoute={activeSafeRoute}
            onSelectDestination={(dest) => {
              setSearchMode('destination');
              handleSelectPlace(dest);
            }}
            onOpenSearch={handleOpenDestinationSearch}
            onOpenVoiceSearch={() => {
              setSearchMode('destination');
              setIsVoiceSearchOpen(true);
            }}
            onStartNavigation={handleStartNavigation}
            onProceedToBriefing={(route) => {
              setActiveSafeRoute(route);
              setCurrentScreen('risk-briefing');
            }}
          />
        )}

        {currentScreen === 'search' && (
          <SearchScreen
            mode={searchMode}
            initialQuery={searchQuery}
            currentGpsLocation={currentGpsPoint}
            onSelectDestination={handleSelectPlace}
            onResetToCurrentGps={handleResetOriginToCurrentGps}
            onOpenVoiceSearch={() => setIsVoiceSearchOpen(true)}
          />
        )}

        {currentScreen === 'risk-briefing' && activeSafeRoute && (
          <RiskBriefingScreen
            safeRoute={activeSafeRoute}
            onProceedToRouteConfirm={() => setCurrentScreen('route-confirm')}
            onStartNavigation={() => handleStartNavigation(activeSafeRoute)}
            onBack={() => setCurrentScreen('route-confirm')}
          />
        )}

        {currentScreen === 'route-confirm' && activeSafeRoute && (
          <SafeRouteConfirmScreen
            safeRoute={activeSafeRoute}
            isCustomOrigin={isCustomOrigin}
            onOpenOriginSearch={handleOpenOriginSearch}
            onOpenDestinationSearch={handleOpenDestinationSearch}
            onResetOriginToCurrentGps={handleResetOriginToCurrentGps}
            onSwapOriginDestination={handleSwapOriginDestination}
            onStartNavigation={() => handleStartNavigation(activeSafeRoute)}
            onStartBriefing={() => setCurrentScreen('risk-briefing')}
            onBack={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'navigation' && activeSafeRoute && (
          <NavigationScreen
            safeRoute={activeSafeRoute}
            onFinishNavigation={() => setCurrentScreen('arrival')}
            onCancelNavigation={() => setCurrentScreen('home')}
            onTriggerException={(type) => setActiveException(type)}
            locationError={userLocation.errorMessage}
          />
        )}

        {currentScreen === 'arrival' && activeSafeRoute && (
          <ArrivalScreen
            safeRoute={activeSafeRoute}
            onReturnHome={() => {
              setSelectedDestination(null);
              setActiveSafeRoute(null);
              setCurrentScreen('home');
            }}
          />
        )}
      </main>

      {/* Modals & Dialogs */}
      <VoiceSearchModal
        isOpen={isVoiceSearchOpen}
        onClose={() => setIsVoiceSearchOpen(false)}
        onResult={handleVoiceSearchResult}
      />

      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        currentLocationName={currentOrigin.name}
      />

      <ExceptionStateModal
        exceptionType={activeException}
        onClose={() => setActiveException('none')}
        onRetry={() => setActiveException('none')}
      />
    </div>
  );
}
