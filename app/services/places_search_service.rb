# frozen_string_literal: true

require "net/http"
require "json"
require "uri"

class PlacesSearchService
  class Error < StandardError
    attr_reader :code

    def initialize(code, message = nil)
      @code = code
      super(message || code.to_s)
    end
  end

  ENDPOINT = URI("https://places.googleapis.com/v1/places:searchNearby")

  def initialize(api_key:)
    @api_key = api_key
  end

  def nearby(latitude:, longitude:, radius_meters:)
    # UI 允许 0m；Places API 的圆半径需为正，0 按 1m 请求（尽量贴近）
    r = radius_meters.to_f.clamp(0.0, 1500.0)
    api_radius = r < 1.0 ? 1.0 : r

    body = {
      includedTypes: [ "restaurant" ],
      maxResultCount: 20,
      locationRestriction: {
        circle: {
          center: { latitude: latitude, longitude: longitude },
          radius: api_radius
        }
      }
    }

    req = Net::HTTP::Post.new(ENDPOINT)
    req["Content-Type"] = "application/json"
    req["X-Goog-Api-Key"] = @api_key
    req["X-Goog-FieldMask"] = "places.id,places.displayName,places.formattedAddress,places.location,places.rating"
    req.body = JSON.generate(body)

    res = Net::HTTP.start(ENDPOINT.hostname, ENDPOINT.port, use_ssl: true, read_timeout: 20, open_timeout: 10) do |http|
      http.request(req)
    end

    payload = JSON.parse(res.body)

    unless res.is_a?(Net::HTTPSuccess)
      msg = payload.dig("error", "message") || res.body
      raise Error.new(:http_error, "Places API #{res.code}: #{msg}")
    end

    if payload["error"]
      raise Error.new(:api_error, payload.dig("error", "message") || payload.inspect)
    end

    places = (payload["places"] || []).map { |p| normalize_place(p) }
    { places: places }
  end

  private

  def normalize_place(p)
    loc = p["location"] || {}
    {
      id: p["id"].to_s,
      name: p.dig("displayName", "text").presence || "未命名餐厅",
      address: p["formattedAddress"],
      lat: loc["latitude"],
      lng: loc["longitude"],
      rating: p["rating"]
    }
  end
end
