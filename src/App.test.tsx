import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { useElevatorStore } from './store/useElevatorStore';
import { createInitialState } from './engine/simulation';
import { getDefaultPreferences } from './utils/storage';

describe('ELEVATE X UI integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useElevatorStore.setState({
      elevator: createInitialState(0),
      prefs: getDefaultPreferences(),
      demoDrawerOpen: false,
      emergencyDialogOpen: false,
      servicePinDialogOpen: false,
      serviceUnlocked: false,
      landingFloorId: 'G',
      hallCallDirection: null,
    });
    window.history.pushState({}, '', '/deck');
  });

  it('renders outside Hall Panel at / and transitions to /deck after lift arrives', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(screen.getByText(/Hall Call Station/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Up/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Down/i })).toBeInTheDocument();

    // Custom landing dropdown opens, selects a floor, and closes with Escape
    const landingSelect = screen.getByRole('combobox', { name: /Your Floor/i });
    await user.click(landingSelect);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: /10\s*Executive Floor 10/i }));
    expect(useElevatorStore.getState().landingFloorId).toBe('10');
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    await user.click(landingSelect);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    await user.click(landingSelect);
    await user.click(screen.getByRole('option', { name: /G\s*Ground Lobby/i }));
    expect(useElevatorStore.getState().landingFloorId).toBe('G');
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    // Lift is already at landing G -> clicking Up opens doors and enters /deck
    await user.click(screen.getByRole('button', { name: /Up/i }));
    expect(await screen.findByText(/Welcome aboard/i)).toBeInTheDocument();

    await waitFor(
      () => {
        expect(window.location.pathname).toBe('/deck');
      },
      { timeout: 2500 },
    );
  });

  it('renders unified deck with Simulation label, Dark/Light toggle, multi-floor keypad, and Emergency guard', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getAllByText(/Simulation/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/ELEVATE X/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Floor 12 —/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Emergency/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Light$/i }));
    expect(document.documentElement.dataset.theme).toBe('light');
    await user.click(screen.getByRole('button', { name: /^Dark$/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('supports toggling multiple floors, clearing all, and confirming LOOK-ordered queue', async () => {
    const user = userEvent.setup();
    render(<App />);

    const floor12 = screen.getByRole('button', { name: /Floor 12 —/i });
    const floor4 = screen.getByRole('button', { name: /Floor 4 —/i });
    const floor8 = screen.getByRole('button', { name: /Floor 8 —/i });

    await user.click(floor12);
    await user.click(floor4);
    await user.click(floor8);
    expect(useElevatorStore.getState().elevator.pendingFloorIds).toEqual(['12', '4', '8']);
    expect(useElevatorStore.getState().elevator.motion).toBe('idle');

    await user.click(floor8);
    expect(useElevatorStore.getState().elevator.pendingFloorIds).toEqual(['12', '4']);
    await user.click(floor8);
    expect(useElevatorStore.getState().elevator.pendingFloorIds).toEqual(['12', '4', '8']);

    await user.click(screen.getByRole('button', { name: /Clear All/i }));
    expect(useElevatorStore.getState().elevator.pendingFloorIds).toEqual([]);

    await user.click(floor12);
    await user.click(floor4);
    await user.click(floor8);
    await user.click(screen.getByRole('button', { name: /Confirm 3 stops/i }));

    expect(useElevatorStore.getState().elevator.queueFloorIds).toEqual(['4', '8', '12']);
    expect(useElevatorStore.getState().elevator.destinationFloorId).toBe('4');
    expect(useElevatorStore.getState().elevator.motion).toBe('moving_up');
    expect(
      screen.getByText(/you can add more stops\. Doors stay locked/i),
    ).toBeInTheDocument();

    // Selecting an extra stop while moving is allowed and merges into the active queue
    const floor6 = screen.getByRole('button', { name: /Floor 6 —/i });
    await user.click(floor6);
    await user.click(screen.getByRole('button', { name: /Confirm 1 stop/i }));
    expect(useElevatorStore.getState().elevator.queueFloorIds).toEqual(['4', '6', '8', '12']);
  });

  it('requires confirmation dialog for Emergency and deactivates cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Emergency/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useElevatorStore.getState().elevator.safety).toBe('normal');

    await user.click(screen.getByRole('button', { name: /Emergency/i }));
    await user.click(screen.getByRole('button', { name: /Activate Emergency/i }));

    await waitFor(() => {
      expect(window.location.pathname).toBe('/emergency');
    });
    expect(useElevatorStore.getState().elevator.safety).toBe('emergency');

    await user.click(await screen.findByRole('button', { name: /Deactivate Emergency/i }));
    expect(useElevatorStore.getState().elevator.safety).toBe('normal');
  });

  it('gates Service Mode behind PIN 123456 and rejects incorrect PIN', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/settings');
    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Unlock Service Mode/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('000000');
    expect(await screen.findByText(/Incorrect PIN/i)).toBeInTheDocument();
    expect(useElevatorStore.getState().serviceUnlocked).toBe(false);

    await user.keyboard('123456');
    await waitFor(() => {
      expect(window.location.pathname).toBe('/service');
    });
    expect(await screen.findByText(/Technician Service Mode/i)).toBeInTheDocument();
  });

  it('adds and removes persons directly from Cabin Load panel on deck', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(useElevatorStore.getState().elevator.passengers).toBe(4);
    await user.click(screen.getByRole('button', { name: /Add person/i }));
    expect(useElevatorStore.getState().elevator.passengers).toBe(5);
    await user.click(screen.getByRole('button', { name: /Remove person/i }));
    expect(useElevatorStore.getState().elevator.passengers).toBe(4);
  });

  it('automatically surfaces Overload screen at 14 passengers and allows return to /deck', async () => {
    const user = userEvent.setup();
    render(<App />);

    act(() => {
      useElevatorStore.getState().dispatch({ type: 'SET_PASSENGERS', count: 14 });
    });
    await waitFor(() => {
      expect(window.location.pathname).toBe('/overload');
    });
    expect(await screen.findByText(/Cabin Overload Warning/i)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Return to Deck/i }));
    await waitFor(() => {
      expect(window.location.pathname).toBe('/deck');
    });
    expect(screen.getAllByText(/Overload active/i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('link', { name: /Overload active — step out to resume/i }));
    await user.click(await screen.findByRole('button', { name: /Clear \(13\)/i }));
    expect(useElevatorStore.getState().elevator.safety).toBe('normal');
  });

  it('renders 404 for removed/unknown routes cleanly', async () => {
    window.history.pushState({}, '', '/floors');
    const { unmount } = render(<App />);
    expect(await screen.findByText(/404 — Route Not Found/i)).toBeInTheDocument();
    unmount();

    window.history.pushState({}, '', '/unknown-page');
    render(<App />);
    expect(await screen.findByText(/404 — Route Not Found/i)).toBeInTheDocument();
  });

  it('switches between Desktop and Mobile screen modes on both Exit (/) and Lift Inside (/deck)', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(document.querySelector('[data-viewport-mode="laptop"]')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Mobile view/i }));
    expect(useElevatorStore.getState().prefs.viewportMode).toBe('mobile');
    expect(document.querySelector('[data-viewport-mode="mobile"]')).toBeInTheDocument();

    // Navigate into /deck while staying in Mobile view, then switch back to Desktop view
    act(() => {
      window.history.pushState({}, '', '/deck');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(await screen.findByRole('button', { name: /Desktop view/i })).toBeInTheDocument();
    expect(document.querySelector('[data-viewport-mode="mobile"]')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Desktop view/i }));
    expect(useElevatorStore.getState().prefs.viewportMode).toBe('laptop');
    expect(document.querySelector('[data-viewport-mode="laptop"]')).toBeInTheDocument();
  });

  it('switches entire UI between English and Tamil and toggles High Contrast on Settings', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/settings');
    render(<App />);

    const tamilButtons = await screen.findAllByRole('button', { name: /தமிழ்/i });
    await user.click(tamilButtons[tamilButtons.length - 1]!);
    expect(document.documentElement.lang).toBe('ta');
    expect(useElevatorStore.getState().prefs.voiceLanguage).toBe('ta');
    expect(screen.getByText(/திரை & குரல் அமைப்புகள்/i)).toBeInTheDocument();
    expect(useElevatorStore.getState().currentAnnouncement).toMatch(/குரல்|தளம்|கதவு/);

    // Switching back to English updates voice banner text immediately (no stale Tamil)
    const englishButtons = screen.getAllByRole('button', { name: /^English$/i });
    await user.click(englishButtons[0]!);
    expect(useElevatorStore.getState().prefs.voiceLanguage).toBe('en');
    expect(useElevatorStore.getState().currentAnnouncement).toMatch(/Voice announcement ready|Doors|Floor/i);
    expect(useElevatorStore.getState().currentAnnouncement).not.toMatch(/[\u0B80-\u0BFF]/);

    await user.click(tamilButtons[tamilButtons.length - 1]!);
    await user.click(screen.getByRole('button', { name: /உயர் வேறுபாடு/i }));
    expect(document.documentElement.dataset.theme).toBe('high_contrast');
    expect(screen.queryByRole('button', { name: /हिन्दी/i })).not.toBeInTheDocument();
  });
});
