<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Order {{ $order->order_number }} confirmed — PixelTech</title>
</head>
<body style="margin:0;padding:0;background:#18183D;background-image:linear-gradient(#2B2558 1px, transparent 1px),linear-gradient(90deg,#2B2558 1px,transparent 1px);background-size:24px 24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border:2px solid #F6E8C5;box-shadow:6px 6px 0 #000;background:#23214f;">
        <tr>
          <td style="background:linear-gradient(90deg,#6A46A7,#39D0C8);border-bottom:2px solid #F6E8C5;padding:10px 14px;font-family:'Courier New',monospace;font-size:12px;font-weight:bold;color:#F6E8C5;">
            PIXELTECH.EXE — ORDER CONFIRMATION
          </td>
        </tr>
        <tr>
          <td style="padding:24px;font-family:Arial,Helvetica,sans-serif;color:#F6E8C5;">
            <p style="margin:0 0 8px;font-family:'Courier New',monospace;font-size:15px;color:#FFD04A;font-weight:bold;">
              ✓ RECEIPT PRINTED
            </p>
            <p style="margin:0 0 4px;font-size:14px;color:#F6E8C5;">Hello {{ $order->user?->name ?? 'valued customer' }},</p>
            <p style="margin:0 0 18px;font-size:13px;color:#c9c3ea;line-height:1.5;">
              Thanks for ordering from PixelTech. Your payment went through and your gear is scheduled to ship — just like a download finishing at 56k, only faster.
            </p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid #2B2558;background:#111233;margin-bottom:18px;">
              <tr>
                <td style="padding:12px;font-size:12px;color:#FFD04A;font-family:'Courier New',monospace;">
                  ORDER # {{ $order->order_number }}
                </td>
              </tr>
              @foreach ($order->items as $item)
              <tr>
                <td style="padding:8px 12px;border-top:1px solid #2B2558;font-size:13px;color:#F6E8C5;">
                  {{ $item->product_name }} &times; {{ $item->quantity }}
                  <span style="float:right;color:#FFD04A;">${{ number_format($item->unit_price * $item->quantity, 2) }}</span>
                </td>
              </tr>
              @endforeach
              <tr>
                <td style="padding:8px 12px;border-top:1px solid #2B2558;font-size:13px;color:#c9c3ea;">
                  Subtotal <span style="float:right;">${{ number_format($order->subtotal, 2) }}</span>
                </td>
              </tr>
              @if ((float) $order->discount > 0)
              <tr>
                <td style="padding:8px 12px;font-size:13px;color:#39D0C8;">
                  Discount <span style="float:right;">&minus;${{ number_format($order->discount, 2) }}</span>
                </td>
              </tr>
              @endif
              <tr>
                <td style="padding:8px 12px;font-size:13px;color:#c9c3ea;">
                  Shipping <span style="float:right;">{{ (float) $order->shipping === 0.0 ? 'FREE' : '$'.number_format($order->shipping, 2) }}</span>
                </td>
              </tr>
              <tr>
                <td style="padding:8px 12px;font-size:13px;color:#c9c3ea;">
                  Tax <span style="float:right;">${{ number_format($order->tax, 2) }}</span>
                </td>
              </tr>
              <tr>
                <td style="padding:10px 12px;border-top:1px solid #2B2558;font-size:14px;color:#FFD04A;font-weight:bold;font-family:'Courier New',monospace;">
                  TOTAL <span style="float:right;">${{ number_format($order->total, 2) }}</span>
                </td>
              </tr>
            </table>

            @if ($order->shipping_address)
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
              <tr>
                <td style="font-family:'Courier New',monospace;font-size:11px;color:#39D0C8;padding-bottom:6px;">SHIP TO</td>
              </tr>
              <tr>
                <td style="font-size:13px;color:#F6E8C5;line-height:1.5;">
                  {{ $order->shipping_address['line1'] }}<br>
                  @if (!empty($order->shipping_address['line2'])){{ $order->shipping_address['line2'] }}<br>@endif
                  {{ $order->shipping_address['city'] }}, {{ $order->shipping_address['state'] ?? '' }} {{ $order->shipping_address['postal_code'] }}<br>
                  {{ $order->shipping_address['country'] }}
                </td>
              </tr>
            </table>
            @endif

            <p style="margin:0 0 18px;font-size:13px;color:#c9c3ea;line-height:1.5;">
              You can track every step from your account's order history. Questions? A real human answers day or night at support@pixeltech.dev.
            </p>

            <p style="margin:0;font-family:'Courier New',monospace;font-size:11px;color:#39D0C8;">
              — PixelTech. Modern accessories. Classic internet.
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>
