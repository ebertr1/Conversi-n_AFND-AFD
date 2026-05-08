package com.converson.app.model;

import java.util.Map;
import java.util.Set;
public class AutomataDTO {
    public String nombre;
    public Set<String> estados;
    public Set<String> alfabeto;
    public Map<String, Map<String, Set<String>>> transiciones; // Estado -> Simbolo -> Set de destinos
    public String estadoInicial;
    public Set<String> estadosFinales;
}