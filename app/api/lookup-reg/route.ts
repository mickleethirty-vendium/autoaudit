import { exceptionReason, LookupReason } from "@/lib/lookupDiagnostics";
import { lookupFailure } from "@/lib/operationalTelemetry";
import { normaliseRegistration as cleanRegistration, isLikelyUkRegistration } from "@/lib/vehicleCheck";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function normalizeOptionalString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function normalizeEngineSize(value: unknown): string | number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    if (value >= 100) {
      return Number((value / 1000).toFixed(1));
    }
    return Number(value.toFixed(1));
  }

  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const numeric = Number(trimmed.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(numeric)) return trimmed;

  if (numeric >= 100) {
    return Number((numeric / 1000).toFixed(1));
  }

  return Number(numeric.toFixed(1));
}

function normalizeBodyType(value: unknown): string | null {
  const raw = normalizeOptionalString(value);
  if (!raw) return null;

  const key = raw.toLowerCase();

  const map: Record<string, string> = {
    "2 axle rigid body": "Car",
    "3 axle rigid body": "Car",
    "4x2": "Car",
    "saloon": "Saloon",
    "estate": "Estate",
    "hatchback": "Hatchback",
    "convertible": "Convertible",
    "coupe": "Coupe",
    "mpv": "MPV",
    "suv": "SUV",
    "station wagon": "Estate",
  };

  return map[key] ?? raw;
}

export async function POST(req: Request) {
  const started = Date.now();
  let awaitingTransport = false;
  const reject = (error: string, status: number, code: LookupReason) => {
    lookupFailure(code, status, Date.now() - started);
    return NextResponse.json({ error, code }, { status });
  };
  try {
    const body = await req.json().catch(() => null);

    const isManual = body?.manual === true;

    if (isManual) {
      const vehicle = body?.vehicle;

      if (!vehicle?.make || !vehicle?.model || !vehicle?.year) {
        return reject("Missing vehicle details", 400, "invalid_input");
      }

      return NextResponse.json({
        manual: true,
        registration: null,
        make: normalizeOptionalString(vehicle.make),
        model: normalizeOptionalString(vehicle.model),
        year:
          typeof vehicle.year === "string" || typeof vehicle.year === "number"
            ? vehicle.year
            : null,
        colour: normalizeOptionalString(vehicle.colour),
        fuelType: normalizeOptionalString(vehicle.fuelType),
        bodyType: normalizeBodyType(vehicle.bodyType),
        engineSize: normalizeEngineSize(vehicle.engineSize),
      });
    }

    const registrationRaw = body?.registration;

    if (!registrationRaw) {
      return reject("Missing registration", 400, "invalid_input");
    }

    const cleanReg = cleanRegistration(String(registrationRaw));

    if (!isLikelyUkRegistration(cleanReg)) {
      return reject("Please enter a valid registration", 400, "invalid_input");
    }

    const apiKey = process.env.DVLA_API_KEY;
    if (!apiKey) {
      return reject("DVLA lookup is not configured", 500, "upstream_unavailable");
    }

    awaitingTransport = true;
    const response = await fetch(
      "https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles",
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ registrationNumber: cleanReg }),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    awaitingTransport = false;
    let data: any = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      if (response.status === 404) {
        return reject("Vehicle not found for that registration", 404, "not_found");
      }

      if (response.status === 400) {
        return reject("DVLA could not match that registration", 400, "upstream_rejected");
      }

      if (response.status === 401 || response.status === 403) {
        return reject("DVLA lookup is currently unavailable", 502, "upstream_rejected");
      }

      return reject("DVLA lookup failed", 502, response.status >= 500 || response.status === 429 ? "upstream_unavailable" : "upstream_rejected");
    }

    const fallbackMake = normalizeOptionalString(body?.make);
    const fallbackModel = normalizeOptionalString(body?.model);
    const fallbackBodyType = normalizeOptionalString(body?.bodyType);
    const fallbackEngineSize = normalizeEngineSize(body?.engineSize);

    return NextResponse.json({
      manual: false,
      registration: cleanReg,
      make: normalizeOptionalString(data?.make) ?? fallbackMake,
      model: normalizeOptionalString(data?.model) ?? fallbackModel ?? null,
      year:
        typeof data?.yearOfManufacture === "number"
          ? data.yearOfManufacture
          : null,
      fuelType: normalizeOptionalString(data?.fuelType),
      engineSize:
        normalizeEngineSize(data?.engineCapacity) ?? fallbackEngineSize ?? null,
      colour: normalizeOptionalString(data?.colour),
      bodyType:
        normalizeBodyType(data?.wheelplan) ??
        normalizeBodyType(data?.bodyType) ??
        fallbackBodyType,
      motStatus: normalizeOptionalString(data?.motStatus),
      taxStatus: normalizeOptionalString(data?.taxStatus),
    });
  } catch (err: any) {
    return reject("Something went wrong while looking up that registration. Please try again.", 500, exceptionReason(err, awaitingTransport));
  }
}
