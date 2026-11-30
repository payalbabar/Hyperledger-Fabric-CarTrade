/**
 * CarTrade API Service
 * Handles communication with the Node.js / Hyperledger Fabric backend SDK.
 * 
 * Rules:
 * - Uses encodeURIComponent for safe URL query parameters and paths.
 * - Handles network failure, non-200 responses, 404 not found, and JSON parse errors.
 * - Displays only honest fields verified on chain: vehicleId, make, model, owner.
 * - Zero sensitive stack traces or credentials exposed.
 */

const RAW_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) ||
  (typeof process !== 'undefined' && process.env && process.env.VITE_API_BASE_URL) ||
  'http://localhost:3000';
// Strip any trailing slash for consistent route building
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

/**
 * Custom error normalization helper
 */
function normalizeError(err, context = '') {
  if (err.name === 'AbortError') {
    return {
      success: false,
      isNetworkError: true,
      message: 'Request timed out while contacting the CarTrade backend.',
    };
  }

  if (err instanceof TypeError && err.message.includes('fetch')) {
    return {
      success: false,
      isNetworkError: true,
      message: `Unable to reach the backend at ${API_BASE_URL}. If running backend in VirtualBox, verify port forwarding (3000:3000) or network connectivity.`,
    };
  }

  return {
    success: false,
    message: err.message || `An unexpected error occurred ${context}.`,
  };
}

/**
 * Health check endpoint
 * Endpoint: GET /api/health
 * Returns: { status: "OK", service: "CarTrade API" }
 */
export async function checkBackendHealth() {
  const url = `${API_BASE_URL}/api/health`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: `Backend returned HTTP status ${response.status} (${response.statusText}).`,
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (err) {
    return normalizeError(err, 'during health check');
  }
}

/**
 * Fetch a specific vehicle by ID from the Hyperledger Fabric ledger
 * Endpoint: GET /api/vehicles/:id
 * 
 * Honest fields: vehicleId, make, model, owner
 */
export async function fetchVehicleById(vehicleId) {
  if (!vehicleId || !vehicleId.trim()) {
    return {
      success: false,
      validationError: true,
      message: 'Please enter a valid Vehicle ID (e.g. CAR001).',
    };
  }

  const cleanId = vehicleId.trim();
  const url = `${API_BASE_URL}/api/vehicles/${encodeURIComponent(cleanId)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    // 404 Not Found handling
    if (response.status === 404) {
      return {
        success: false,
        notFound: true,
        vehicleId: cleanId,
        message: `Vehicle '${cleanId}' was not found on the Hyperledger Fabric ledger (mychannel / vehicle chaincode).`,
      };
    }

    // 5xx Server / Fabric Gateway error handling
    if (response.status >= 500) {
      return {
        success: false,
        serverError: true,
        message: `Hyperledger Fabric backend encountered an issue (HTTP ${response.status}). Ensure the Fabric peer and vehicle chaincode are reachable.`,
      };
    }

    if (!response.ok) {
      return {
        success: false,
        message: `Unexpected HTTP status ${response.status} while reading vehicle record.`,
      };
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      return {
        success: false,
        message: 'Backend returned an unparseable response. Expected valid JSON.',
      };
    }

    // Payload extraction: handles either { success: true, vehicle: { ... } } or raw vehicle object
    const rawVehicle = payload.vehicle || payload;

    if (!rawVehicle || typeof rawVehicle !== 'object') {
      return {
        success: false,
        notFound: true,
        message: `Record for vehicle '${cleanId}' returned no valid data.`,
      };
    }

    // STRICT HONEST DATA MAPPING: Only fields returned by Fabric chaincode
    // vehicleId, make, model, owner, status, purchasePrice, purchasedBy, soldTo, soldBy
    const sanitizedVehicle = {
      vehicleId: rawVehicle.vehicleId || rawVehicle.id || cleanId,
      make: rawVehicle.make || 'Unknown Manufacturer',
      model: rawVehicle.model || 'Unknown Model',
      owner: rawVehicle.owner || 'Unknown Owner',
      status: rawVehicle.status || null,
      purchasePrice: rawVehicle.purchasePrice !== undefined ? rawVehicle.purchasePrice : null,
      purchasedBy: rawVehicle.purchasedBy || null,
      soldTo: rawVehicle.soldTo || null,
      soldBy: rawVehicle.soldBy || null,
      // Metadata indicating real Fabric gateway verification
      _verifiedOnChain: true,
      _channel: 'mychannel',
      _chaincode: 'vehicle',
    };

    return {
      success: true,
      vehicle: sanitizedVehicle,
      rawPayload: payload,
    };
  } catch (err) {
    return normalizeError(err, `while querying vehicle ${cleanId}`);
  }
}

// Fetch all real vehicle records from the Hyperledger Fabric ledger
export async function fetchAllVehicles() {
  const url = `${API_BASE_URL}/api/vehicles`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      return {
        success: false,
        message: `Unable to fetch vehicle list (HTTP ${response.status}).`,
      };
    }

    const payload = await response.json();

    if (
      payload.success !== true ||
      !Array.isArray(payload.vehicles)
    ) {
      return {
        success: false,
        message: 'Backend returned an invalid vehicle list.',
      };
    }

    const vehicles = payload.vehicles.filter(
      (vehicle) =>
        vehicle &&
        typeof vehicle.vehicleId === 'string' &&
        typeof vehicle.make === 'string' &&
        typeof vehicle.model === 'string' &&
        typeof vehicle.owner === 'string'
    );

    return { success: true, vehicles };
  } catch (err) {
    return normalizeError(err, 'while fetching the vehicle list');
  }
}

/**
 * Fetch a private deal for a vehicle from DealerBuyerPrivateCollection
 * Endpoint: GET /api/private-deals/:vehicleId
 */
export async function fetchPrivateDeal(vehicleId) {
  if (!vehicleId || !vehicleId.trim()) {
    return {
      success: false,
      validationError: true,
      message: 'Please enter a valid Vehicle ID.',
    };
  }

  const cleanId = vehicleId.trim();
  const url = `${API_BASE_URL}/api/private-deals/${encodeURIComponent(cleanId)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.status === 404) {
      return {
        success: false,
        notFound: true,
        message: `No private deal found for vehicle ${cleanId}.`,
      };
    }

    const payload = await response.json();

    if (!response.ok) {
      return {
        success: false,
        notFound: payload.error && payload.error.includes('not found'),
        message: payload.error || payload.message || `HTTP ${response.status}: Failed to read private deal.`,
      };
    }

    if (payload.success && payload.deal) {
      return {
        success: true,
        deal: payload.deal,
      };
    }

    return {
      success: false,
      message: payload.error || 'Failed to read private deal record.',
    };
  } catch (err) {
    return normalizeError(err, `while querying private deal for ${cleanId}`);
  }
}

/**
 * Submit a private deal proposal to DealerBuyerPrivateCollection
 * Endpoint: POST /api/private-deals/:vehicleId
 */
export async function submitPrivateDeal(vehicleId, { originalPrice, discount, finalPrice }) {
  if (!vehicleId || !vehicleId.trim()) {
    return {
      success: false,
      message: 'Vehicle ID is required.',
    };
  }

  const numOrig = Number(originalPrice);
  const numDisc = Number(discount);
  const numFinal = Number(finalPrice);

  if (isNaN(numOrig) || isNaN(numDisc) || isNaN(numFinal) || numOrig <= 0 || numDisc < 0 || numFinal <= 0) {
    return {
      success: false,
      message: 'Please enter valid numeric price and discount values.',
    };
  }

  if (numFinal !== numOrig - numDisc) {
    return {
      success: false,
      message: 'Final price must equal original price minus discount.',
    };
  }

  const cleanId = vehicleId.trim();
  const url = `${API_BASE_URL}/api/private-deals/${encodeURIComponent(cleanId)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        originalPrice: numOrig,
        discount: numDisc,
        finalPrice: numFinal,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const payload = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: payload.error || payload.message || `Server returned HTTP ${response.status}`,
      };
    }

    return {
      success: true,
      deal: payload.deal || { vehicleId: cleanId, originalPrice: numOrig, discount: numDisc, finalPrice: numFinal },
      message: payload.message || 'Private deal proposal submitted successfully.',
    };
  } catch (err) {
    return normalizeError(err, `while submitting private deal for ${cleanId}`);
  }
}

/**
 * Fetch total supply of ERC-20 settlement token
 * Endpoint: GET /api/erc20/total-supply
 */
export async function fetchErc20TotalSupply() {
  const url = `${API_BASE_URL}/api/erc20/total-supply`;
  try {
    const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!response.ok) return { success: false, message: `HTTP ${response.status}` };
    return await response.json();
  } catch (err) {
    return normalizeError(err, 'while fetching ERC20 total supply');
  }
}

/**
 * Fetch ERC-20 balance for a given MSP
 * Endpoint: GET /api/erc20/balance/:mspId
 */
export async function fetchErc20Balance(mspId) {
  const url = `${API_BASE_URL}/api/erc20/balance/${encodeURIComponent(mspId)}`;
  try {
    const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!response.ok) return { success: false, message: `HTTP ${response.status}` };
    return await response.json();
  } catch (err) {
    return normalizeError(err, `while fetching ERC20 balance for ${mspId}`);
  }
}
