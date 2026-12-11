import { onRequestOptions as __api_cloudinary_delete_ts_onRequestOptions } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/cloudinary/delete.ts"
import { onRequestPost as __api_cloudinary_delete_ts_onRequestPost } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/cloudinary/delete.ts"
import { onRequestGet as __api_payment_check_status_ts_onRequestGet } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/payment/check-status.ts"
import { onRequestOptions as __api_payment_check_status_ts_onRequestOptions } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/payment/check-status.ts"
import { onRequestPost as __api_payment_check_status_ts_onRequestPost } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/payment/check-status.ts"
import { onRequestOptions as __api_payment_create_transaction_ts_onRequestOptions } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/payment/create-transaction.ts"
import { onRequestPost as __api_payment_create_transaction_ts_onRequestPost } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/payment/create-transaction.ts"
import { onRequestOptions as __api_payment_midtrans_webhook_ts_onRequestOptions } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/payment/midtrans-webhook.ts"
import { onRequestPost as __api_payment_midtrans_webhook_ts_onRequestPost } from "/home/enki/react_terdokumentasi/sekarsitwed/functions/api/payment/midtrans-webhook.ts"

export const routes = [
    {
      routePath: "/api/cloudinary/delete",
      mountPath: "/api/cloudinary",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_cloudinary_delete_ts_onRequestOptions],
    },
  {
      routePath: "/api/cloudinary/delete",
      mountPath: "/api/cloudinary",
      method: "POST",
      middlewares: [],
      modules: [__api_cloudinary_delete_ts_onRequestPost],
    },
  {
      routePath: "/api/payment/check-status",
      mountPath: "/api/payment",
      method: "GET",
      middlewares: [],
      modules: [__api_payment_check_status_ts_onRequestGet],
    },
  {
      routePath: "/api/payment/check-status",
      mountPath: "/api/payment",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_payment_check_status_ts_onRequestOptions],
    },
  {
      routePath: "/api/payment/check-status",
      mountPath: "/api/payment",
      method: "POST",
      middlewares: [],
      modules: [__api_payment_check_status_ts_onRequestPost],
    },
  {
      routePath: "/api/payment/create-transaction",
      mountPath: "/api/payment",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_payment_create_transaction_ts_onRequestOptions],
    },
  {
      routePath: "/api/payment/create-transaction",
      mountPath: "/api/payment",
      method: "POST",
      middlewares: [],
      modules: [__api_payment_create_transaction_ts_onRequestPost],
    },
  {
      routePath: "/api/payment/midtrans-webhook",
      mountPath: "/api/payment",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_payment_midtrans_webhook_ts_onRequestOptions],
    },
  {
      routePath: "/api/payment/midtrans-webhook",
      mountPath: "/api/payment",
      method: "POST",
      middlewares: [],
      modules: [__api_payment_midtrans_webhook_ts_onRequestPost],
    },
  ]