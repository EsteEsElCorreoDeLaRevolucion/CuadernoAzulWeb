# Expresiones de transición parallax para xfade (formato gbrp; P va de 1 a 0).
def parallax(direction, depth=0.3, dark=0.45):
    e = "(3*pow(1-P,2)-2*pow(1-P,3))"
    plane = lambda f: f"if(eq(PLANE,0),{f('0')},if(eq(PLANE,1),{f('1')},{f('2')}))"
    if direction == 'up':      # la siguiente sección está más abajo en la página: entra desde abajo
        edge = f"H*(1-{e})"
        inB = f"gte(Y,{edge})"
        b = plane(lambda p: f"b{p}(X,Y-{edge})")
        a = plane(lambda p: f"a{p}(X,Y+{depth}*H*{e})")
        dist = f"({edge}-Y)"
    else:                      # está más arriba: entra desde arriba
        edge = f"H*{e}"
        inB = f"lt(Y,{edge})"
        b = plane(lambda p: f"b{p}(X,Y+H-{edge})")
        a = plane(lambda p: f"a{p}(X,Y-{depth}*H*{e})")
        dist = f"(Y-{edge})"
    # la sección que se va se oscurece y recibe una sombra suave junto al borde de la que entra
    shade = f"(1-{dark}*{e})*(1-0.35*{e}*exp(-{dist}/60))"
    return f"if({inB},{b},{a}*{shade})"
