import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = [
    "locateBtn",
    "locationStatus",
    "step2",
    "radius",
    "radiusLabel",
    "searchBtn",
    "searchStatus",
    "mapWrap",
    "map",
    "placeCount",
    "gachaBtn",
    "wheelSection",
    "wheel",
    "wheelDisk",
    "wheelLabels",
    "wheelCenter",
    "spinBtn",
    "resultSection",
    "resultName",
    "resultAddress",
    "resultRating",
    "embed",
  ]

  static values = {
    apiKey: String,
    mapsConfigured: Boolean,
    csrfToken: String,
  }

  connect() {
    this.places = []
    this.map = null
    this.markers = []
    this.mapsReady = false
    this.spinIntervalId = null
    this.lat = null
    this.lng = null

    if (this.mapsConfiguredValue && this.apiKeyValue) {
      this.loadMapsScript()
    }

    this.radiusTarget.addEventListener("input", () => this.updateRadiusLabel())
    this.updateRadiusLabel()
  }

  updateRadiusLabel() {
    this.radiusLabelTarget.textContent = `${this.radiusTarget.value} m`
  }

  loadMapsScript() {
    if (window.google?.maps) {
      this.mapsReady = true
      return
    }
    const cbName = `eatFlowMapsCb_${Date.now()}`
    window[cbName] = () => {
      this.mapsReady = true
      delete window[cbName]
      if (this.lat != null && this.places.length) this.renderMap()
    }
    const script = document.createElement("script")
    script.async = true
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(this.apiKeyValue)}&callback=${cbName}`
    document.head.appendChild(script)
  }

  requestLocation() {
    if (!navigator.geolocation) {
      this.locationStatusTarget.textContent = "当前浏览器不支持定位"
      return
    }
    this.locationStatusTarget.textContent = "定位中…"
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.lat = pos.coords.latitude
        this.lng = pos.coords.longitude
        this.locationStatusTarget.textContent = `已获取：${this.lat.toFixed(5)}, ${this.lng.toFixed(5)}`
        this.enableStep2()
      },
      (err) => {
        this.locationStatusTarget.textContent = `定位失败：${err.message || "请检查权限"}`
      },
      { enableHighAccuracy: true, timeout: 20000 },
    )
  }

  enableStep2() {
    this.step2Target.classList.remove("opacity-50", "pointer-events-none")
    this.step2Target.classList.add(
      "ring-1",
      "ring-emerald-500/25",
      "shadow-lg",
      "shadow-emerald-950/20",
    )
  }

  async searchNearby() {
    if (this.lat == null || this.lng == null) {
      this.searchStatusTarget.textContent = "请先获取位置"
      return
    }
    this.searchStatusTarget.textContent = "搜索中…"
    this.gachaBtnTarget.classList.add("hidden")
    const radius = parseInt(this.radiusTarget.value, 10)
    const qs = new URLSearchParams({ lat: String(this.lat), lng: String(this.lng), radius_m: String(radius) })
    const res = await fetch(`/api/places/nearby?${qs}`, {
      headers: {
        Accept: "application/json",
        "X-CSRF-Token": this.csrfTokenValue,
      },
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      this.searchStatusTarget.textContent = data.message || data.error || `请求失败（${res.status}）`
      return
    }
    this.places = data.places || []
    this.searchStatusTarget.textContent =
      this.places.length > 0 ? `找到 ${this.places.length} 家餐厅` : "未发现餐厅，可尝试扩大搜索半径"
    this.placeCountTarget.textContent =
      this.places.length > 0 ? `共 ${this.places.length} 个结果` : ""

    if (this.places.length > 0) {
      this.gachaBtnTarget.classList.remove("hidden")
      this.mapWrapTarget.classList.remove("hidden")
      this.renderMap()
    } else {
      this.mapWrapTarget.classList.add("hidden")
    }
  }

  renderMap() {
    if (!this.mapsReady || !this.lat || !this.places.length) return

    const center = { lat: this.lat, lng: this.lng }
    if (!this.map) {
      this.map = new google.maps.Map(this.mapTarget, {
        center,
        zoom: 14,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      })
    } else {
      this.map.setCenter(center)
    }

    this.markers.forEach((m) => m.setMap(null))
    this.markers = []

    const bounds = new google.maps.LatLngBounds()
    bounds.extend(center)

    this.places.forEach((p) => {
      if (p.lat == null || p.lng == null) return
      const pos = { lat: p.lat, lng: p.lng }
      bounds.extend(pos)
      const marker = new google.maps.Marker({
        map: this.map,
        position: pos,
        title: p.name,
      })
      this.markers.push(marker)
    })

    this.map.fitBounds(bounds, 48)
  }

  openWheel() {
    if (!this.places.length) return
    this.wheelSectionTarget.classList.remove("hidden")
    this.resultSectionTarget.classList.add("hidden")
    this.wheelTarget.style.transition = "none"
    this.wheelTarget.style.transform = "none"
    void this.wheelTarget.offsetWidth
    this.renderWheelSlices()
    this.wheelCenterTarget.textContent = "点击下方「开转」"
    this.wheelSectionTarget.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  /** 扇形「蛋糕」：每店一色 + 环上简称 */
  renderWheelSlices() {
    const n = this.places.length
    if (!n || !this.hasWheelDiskTarget) return

    const seg = 360 / n
    const stops = []
    for (let i = 0; i < n; i++) {
      const c = this.sliceColor(i, n)
      const a0 = i * seg
      const a1 = i === n - 1 ? 360 : (i + 1) * seg
      stops.push(`${c} ${a0}deg ${a1}deg`)
    }
    this.wheelDiskTarget.style.background = `conic-gradient(from 0deg, ${stops.join(", ")})`

    this.wheelLabelsTarget.innerHTML = ""
    const maxChars = n > 14 ? 3 : n > 10 ? 4 : 6
    const labelR = n > 16 ? 34 : 38

    for (let i = 0; i < n; i++) {
      const name = this.places[i]?.name || ""
      const text = this.abbreviateLabel(name, maxChars)
      const midDeg = (i + 0.5) * seg
      const φ = (midDeg * Math.PI) / 180
      const x = 50 + labelR * Math.sin(φ)
      const y = 50 - labelR * Math.cos(φ)

      const span = document.createElement("span")
      span.className = "absolute max-w-[40%] text-center break-all [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]"
      span.style.left = `${x}%`
      span.style.top = `${y}%`
      span.style.transform = `translate(-50%, -50%) rotate(${midDeg}deg)`
      span.textContent = text
      this.wheelLabelsTarget.appendChild(span)
    }
  }

  sliceColor(i, n) {
    const h = Math.round((i * 360) / Math.max(n, 1))
    const s = 62 + (i % 3) * 6
    const l = 38 + (i % 2) * 5
    return `hsl(${h} ${s}% ${l}%)`
  }

  abbreviateLabel(name, maxChars) {
    const s = String(name).trim()
    if (!s) return "?"
    if (s.length <= maxChars) return s
    return `${s.slice(0, maxChars)}…`
  }

  spin() {
    if (!this.places.length) return
    if (this.spinIntervalId) {
      window.clearInterval(this.spinIntervalId)
      this.spinIntervalId = null
    }
    this.spinBtnTarget.disabled = true
    this.wheelTarget.style.transition = "none"
    this.wheelTarget.style.transform = "rotate(0deg)"
    void this.wheelTarget.offsetWidth

    const winnerIndex = Math.floor(Math.random() * this.places.length)
    const winner = this.places[winnerIndex]

    const extraTurns = 4 + Math.floor(Math.random() * 3)
    const segment = 360 / this.places.length
    const landAngle = extraTurns * 360 + (360 - winnerIndex * segment - segment / 2)
    this.wheelTarget.style.transition = "transform 2.8s cubic-bezier(0.2, 0.8, 0.2, 1)"
    this.wheelTarget.style.transform = `rotate(${landAngle}deg)`

    let tick = 0
    const totalTicks = 45
    this.spinIntervalId = window.setInterval(() => {
      const idx = tick % this.places.length
      this.wheelCenterTarget.textContent = this.places[idx].name
      tick++
      if (tick >= totalTicks) {
        window.clearInterval(this.spinIntervalId)
        this.spinIntervalId = null
        this.wheelCenterTarget.textContent = winner.name
      }
    }, 60)

    window.setTimeout(() => {
      if (this.spinIntervalId) {
        window.clearInterval(this.spinIntervalId)
        this.spinIntervalId = null
      }
      this.wheelCenterTarget.textContent = winner.name
      this.showResult(winner)
      this.spinBtnTarget.disabled = false
    }, 2900)
  }

  spinAgain() {
    this.resultSectionTarget.classList.add("hidden")
    this.wheelSectionTarget.classList.remove("hidden")
    this.wheelTarget.style.transition = "none"
    this.wheelTarget.style.transform = "none"
    void this.wheelTarget.offsetWidth
    this.renderWheelSlices()
    this.wheelCenterTarget.textContent = "点击下方「开转」"
    this.wheelSectionTarget.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  showResult(place) {
    this.resultNameTarget.textContent = place.name
    this.resultAddressTarget.textContent = place.address || ""
    this.resultRatingTarget.textContent = place.rating != null ? `Google 评分：${place.rating}` : ""

    const lat = place.lat
    const lng = place.lng
    if (lat != null && lng != null) {
      if (this.mapsConfiguredValue && this.apiKeyValue) {
        this.embedTarget.src = `https://www.google.com/maps/embed/v1/view?key=${encodeURIComponent(this.apiKeyValue)}&center=${lat},${lng}&zoom=16&maptype=roadmap`
      } else {
        this.embedTarget.src = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed&hl=zh-CN`
      }
    } else {
      this.embedTarget.src = ""
    }

    this.resultSectionTarget.classList.remove("hidden")
    this.resultSectionTarget.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}
