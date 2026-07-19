import { useEffect, useRef, useState } from "react"
import { Download, Loader2, Mail, Upload } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getCurrency, setCurrency } from "@/db/settings"
import { setCurrencyCode } from "@/lib/format"
import { exportCSV, exportJSON, importJSON } from "@/db/backup"
import {
  getGmailQuery,
  getGmailToken,
  setGmailQuery,
  setGmailToken,
  startGmailAuth,
  syncGmail,
} from "@/lib/gmailClient"

const CURRENCIES = ["USD", "EUR", "MXN", "COP", "ARS", "CLP", "PEN", "GBP"]

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function SettingsDialog({ open, onOpenChange, onChanged }: Props) {
  const [currency, setCur] = useState("USD")
  const [gmailConnected, setGmailConnected] = useState(false)
  const [query, setQuery] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    void (async () => {
      setCur(await getCurrency())
      setQuery(await getGmailQuery())
      setGmailConnected(Boolean(await getGmailToken()))
      setMessage("")
    })()
  }, [open])

  async function handleCurrency(code: string) {
    setCur(code)
    await setCurrency(code)
    setCurrencyCode(code)
    onChanged()
  }

  async function handleSync() {
    setBusy(true)
    setMessage("")
    try {
      await setGmailQuery(query)
      const count = await syncGmail()
      setMessage(
        count > 0
          ? `Se importaron ${count} gasto(s) desde tu correo.`
          : "No se encontraron gastos nuevos.",
      )
      onChanged()
    } catch (err) {
      setMessage((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function handleConnect() {
    setBusy(true)
    setMessage("")
    try {
      await startGmailAuth()
    } catch (err) {
      setMessage((err as Error).message)
      setBusy(false)
    }
  }

  async function handleDisconnect() {
    await setGmailToken("")
    setGmailConnected(false)
    setMessage("Gmail desconectado.")
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const n = await importJSON(file)
      setMessage(`Respaldo restaurado: ${n} gasto(s).`)
      onChanged()
    } catch (err) {
      setMessage((err as Error).message)
    } finally {
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ajustes</DialogTitle>
          <DialogDescription>
            Moneda, conexión con tu correo y respaldos.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-1.5">
          <Label>Moneda</Label>
          <Select value={currency} onValueChange={handleCurrency}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2 rounded-lg border p-3">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium">Correo (notificaciones bancarias)</p>
          </div>
          <p className="text-xs text-muted-foreground">
            {gmailConnected
              ? "Gmail conectado. Sincroniza para importar cargos recientes."
              : "Conecta tu Gmail para extraer automáticamente las notificaciones de tu banco."}
          </p>
          <div className="grid gap-1.5">
            <Label htmlFor="gmail-query" className="text-xs">
              Filtro de búsqueda en Gmail
            </Label>
            <Input
              id="gmail-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-9 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {gmailConnected ? (
              <>
                <Button size="sm" onClick={handleSync} disabled={busy}>
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                  Sincronizar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDisconnect}
                  disabled={busy}
                >
                  Desconectar
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={handleConnect} disabled={busy}>
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                Conectar Gmail
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-2 rounded-lg border p-3">
          <p className="text-sm font-medium">Respaldos</p>
          <p className="text-xs text-muted-foreground">
            Tus datos viven solo en este dispositivo. Exporta para respaldar o
            mover a otro equipo.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => void exportJSON()}>
              <Download className="h-4 w-4" /> JSON
            </Button>
            <Button size="sm" variant="outline" onClick={() => void exportCSV()}>
              <Download className="h-4 w-4" /> CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-4 w-4" /> Importar
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>

        {message && (
          <p className="text-sm text-muted-foreground">{message}</p>
        )}
      </DialogContent>
    </Dialog>
  )
}
