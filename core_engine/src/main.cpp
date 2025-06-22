#include "engine.h"
#include <iostream>
#include <signal.h>

std::unique_ptr<Engine> g_engine;

void SignalHandler(int signal) {
    if (g_engine) {
        g_engine->Stop();
    }
}

int main(int argc, char* argv[]) {
    signal(SIGINT, SignalHandler);
    signal(SIGTERM, SignalHandler);

    g_engine = std::make_unique<Engine>();
    
    if (!g_engine->Initialize(1920, 1080)) {
        std::cerr << "Failed to initialize engine" << std::endl;
        return 1;
    }
    
    std::cout << "ViPro Engine started..." << std::endl;
    std::cout << "Press Ctrl+C to stop" << std::endl;
    
    g_engine->Run();
    
    std::cout << "Engine stopped" << std::endl;
    return 0;
}