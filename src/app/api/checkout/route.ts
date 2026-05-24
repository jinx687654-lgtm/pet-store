import { NextResponse } from "next/server";

// --- MOCK DROPSHIPPING SUPPLIER API URL ---
const MOCK_SUPPLIER_API = "https://api.cjdropshipping.com/v2/order/create";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, customer, items, total, paymentStatus } = body;

    // 1. Strict Payment Check
    if (paymentStatus !== "SUCCESS") {
      return NextResponse.json(
        { error: "Payment verification failed. Automated fulfillment aborted." },
        { status: 400 }
      );
    }

    console.log(`[Webhook] Payment verified successfully for Order: ${orderId}`);

    // 2. Map items to Supplier specifications
    const supplierItems = items.map((item: any) => ({
      sku: `PET-TOY-${item.id}-${item.name.replace(/\s+/g, "-").toUpperCase()}`,
      quantity: item.quantity,
      declaredValue: item.price
    }));

    // 3. Automated Order placement to Dropshipping Seller API
    console.log(`[Supplier API] Dispatched order details to CJ Dropshipping / AliExpress mockup...`);
    
    let supplierResponse;
    try {
      // We simulate sending order details to the supplier's REST API endpoint
      const response = await fetch(MOCK_SUPPLIER_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer MOCK_SUPPLIER_JWT_TOKEN"
        },
        body: JSON.stringify({
          shipperAddress: {
            name: "PawGlass Store Fulfillment Center",
            country: "US",
            city: "Los Angeles",
            zip: "90001",
            phone: "+1-800-555-PAWS"
          },
          consigneeAddress: {
            name: customer.name,
            email: customer.email,
            address: customer.address,
            city: customer.city,
            zip: customer.zip,
            phone: customer.phone || "+1-000-000-0000"
          },
          items: supplierItems,
          shippingMethod: "CJ Packet Sensitive Fast",
          paymentMethod: "Prepaid_Stripe"
        })
      });
      
      // Since this is a mockup URL, we fallback if it fails, simulating a successful supplier response
      if (response.ok) {
        supplierResponse = await response.json();
      } else {
        throw new Error("Mock supplier endpoint unreachable. Initializing local dropshipping fallback simulator...");
      }
    } catch (e) {
      // Local fallback simulator: logs details, generates supplier tracking number, and proceeds
      const trackingNumber = `LP${Math.floor(100000000 + Math.random() * 900000000)}CN`;
      supplierResponse = {
        success: true,
        supplierOrderId: `SUP-${Math.floor(100000 + Math.random() * 900000)}`,
        status: "DISPATCHED_TO_SHIPPER",
        trackingNumber: trackingNumber,
        estimatedDelivery: "7-12 Business Days",
        costCharged: total * 0.45 // Dropshipper charges 45% of retail price
      };
    }

    console.log(`[Fulfillment SUCCESS] Supplier order created! Supplier ID: ${supplierResponse.supplierOrderId}`);
    console.log(`[Supplier Shipping] Tracking number issued: ${supplierResponse.trackingNumber}`);

    // 4. Return success and auto-fulfillment log to storefront
    return NextResponse.json({
      success: true,
      message: "Order automatically dispatched to dropshipping supplier successfully!",
      orderId,
      supplierOrderId: supplierResponse.supplierOrderId,
      trackingNumber: supplierResponse.trackingNumber,
      estimatedDelivery: supplierResponse.estimatedDelivery,
      costCharged: supplierResponse.costCharged
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Internal automation error: " + error.message },
      { status: 500 }
    );
  }
}
