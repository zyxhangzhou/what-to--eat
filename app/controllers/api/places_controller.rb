# frozen_string_literal: true

module Api
  class PlacesController < ApplicationController
    def nearby
      key = ENV["GOOGLE_MAPS_API_KEY"].presence
      unless key
        render json: {
          error: "missing_api_key",
          message: "请设置环境变量 GOOGLE_MAPS_API_KEY，并在 Google Cloud 启用 Places API（New）与 Maps JavaScript API。"
        }, status: :service_unavailable
        return
      end

      lat = Float(params.require(:lat))
      lng = Float(params.require(:lng))
      radius_m = params[:radius_m]
      radius = radius_m.nil? ? 1000 : radius_m.to_i
      radius = radius.clamp(0, 1500)

      result = PlacesSearchService.new(api_key: key).nearby(
        latitude: lat,
        longitude: lng,
        radius_meters: radius
      )
      render json: result
    rescue PlacesSearchService::Error => e
      render json: { error: e.code.to_s, message: e.message }, status: :unprocessable_entity
    rescue ArgumentError, ActionController::ParameterMissing => e
      render json: { error: "bad_request", message: e.message }, status: :bad_request
    end
  end
end
