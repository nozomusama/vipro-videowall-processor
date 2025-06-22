#include "engine.h"
#include "layer_manager.h"
#include "renderer.h"
#include "grpc_server.h"
#include <iostream>
#include <GLFW/glfw3.h>

Engine::Engine()
    : running_(false)
    , is_playing_(false)
    , playhead_position_(0.0f)
    , window_width_(1920)
    , window_height_(1080) {
}

Engine::~Engine() {
    Stop();
}

bool Engine::Initialize(int width, int height) {
    window_width_ = width;
    window_height_ = height;

    if (!glfwInit()) {
        std::cerr << "Failed to initialize GLFW" << std::endl;
        return false;
    }

    layer_manager_ = std::make_unique<LayerManager>();
    renderer_ = std::make_unique<Renderer>();
    
    if (!renderer_->Initialize(window_width_, window_height_)) {
        std::cerr << "Failed to initialize renderer" << std::endl;
        return false;
    }

    grpc_server_ = std::make_unique<GrpcServer>(this, layer_manager_.get());
    
    return true;
}

void Engine::Run() {
    running_ = true;
    
    grpc_thread_ = std::thread([this]() {
        grpc_server_->Run();
    });
    
    render_thread_ = std::thread(&Engine::RenderLoop, this);
    
    render_thread_.join();
    grpc_thread_.join();
}

void Engine::Stop() {
    running_ = false;
    
    if (grpc_server_) {
        grpc_server_->Shutdown();
    }
    
    if (render_thread_.joinable()) {
        render_thread_.join();
    }
    
    if (grpc_thread_.joinable()) {
        grpc_thread_.join();
    }
}

void Engine::Play() {
    std::lock_guard<std::mutex> lock(state_mutex_);
    if (!is_playing_) {
        is_playing_ = true;
        play_start_time_ = std::chrono::steady_clock::now();
        play_start_position_ = playhead_position_;
    }
}

void Engine::Pause() {
    std::lock_guard<std::mutex> lock(state_mutex_);
    is_playing_ = false;
}

void Engine::Seek(float position) {
    std::lock_guard<std::mutex> lock(state_mutex_);
    playhead_position_ = position;
    if (is_playing_) {
        play_start_time_ = std::chrono::steady_clock::now();
        play_start_position_ = position;
    }
}

void Engine::RenderLoop() {
    while (running_) {
        UpdatePlayhead();
        
        auto layers = layer_manager_->GetActiveLayers(playhead_position_);
        
        renderer_->BeginFrame();
        
        for (const auto& layer : layers) {
            renderer_->RenderLayer(layer);
        }
        
        renderer_->EndFrame();
        
        std::this_thread::sleep_for(std::chrono::milliseconds(16)); // ~60 FPS
    }
}

void Engine::UpdatePlayhead() {
    std::lock_guard<std::mutex> lock(state_mutex_);
    if (is_playing_) {
        auto now = std::chrono::steady_clock::now();
        auto elapsed = std::chrono::duration_cast<std::chrono::duration<float>>(
            now - play_start_time_).count();
        playhead_position_ = play_start_position_ + elapsed;
    }
}