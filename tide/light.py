world=bpy.data.worlds.new('Last light over the channel');sc.world=world;world.use_nodes=True
tr=world.node_tree;bg=tr.nodes['Background'];v=tex(tr,'Generated');sep=node(tr,'SeparateXYZ',v)
vis=node(tr,'LightPath').outputs
x=sep.outputs[0];z=sep.outputs[2]
u=mathn(tr,'ADD',.465,mathn(tr,'MULTIPLY',x,.639))
w=mathn(tr,'ADD',.088,mathn(tr,'MULTIPLY',z,2.012))
uv=node(tr,'CombineXYZ',u,w,0.).outputs[0]
sky=picture(tr,'cirrus',uv)
tint=ramp(tr,z,[(0.,(1.23,.76,.469,1)),(.084,(1.016,.72,.523,1)),(.317,(.45,.564,.739,1)),(.574,(.255,.366,.58,1))])
sky=vec(tr,'MULTIPLY',sky,(1.34,1.21,1.16))
clouds=mix(tr,.235,vec(tr,'MULTIPLY',sky,(2.29,1.986,1.81)),tint)
direction=Vector((.293,1.,.108)).normalized()
dot=node(tr,'VectorMath',v,direction,operation='DOT_PRODUCT').outputs[1]
halo=mathn(tr,'POWER',mathn(tr,'MAXIMUM',dot,.0),40.)
disc=mathn(tr,'POWER',mathn(tr,'MAXIMUM',dot,.0),7720.)
clouds=vec(tr,'ADD',clouds,vec(tr,'MULTIPLY',halo,(1.346,.588,.198)))
clouds=vec(tr,'ADD',clouds,vec(tr,'MULTIPLY',disc,(23.,15.,7.)))
ambient=mix(tr,S(0,1,.21),(.49,.635,.88,1.),(.89,.673,.482,1.))
k=mathn(tr,'MAXIMUM',vis['Is Camera Ray'],vis['Is Glossy Ray'])
setin(bg,Color=mix(tr,k,ambient,clouds),Strength=.878)
sun=light('Sun • rim','SUN',axis,(191,11,-12),4.08,0xffc88c);sun.data.angle=.046
sun.rotation_euler=Vector([-.293,-.321,1]).to_track_quat('-Z','Y').to_euler()
fill=light('Soft sun • reflected from road','SUN',axis,(151,14,10),1.048,0xffe8cd);fill.data.angle=.64
fill.rotation_euler=Vector([.54,-.69,-.853]).to_track_quat('-Z','Y').to_euler()
bind(sun.data,'energy',2.597+cam[:,16]*1.71,step=10)
bind(fill.data,'energy',1.37-cam[:,16]*.397,step=10)
sc.view_settings.exposure=.15
beacon=light('Fresnel • lighthouse','POINT',axis,(198.25,7.31,-30.934),121.,0xffd392)
beacon.data.shadow_soft_size=.361
bind(beacon.data,'energy',21+228*np.maximum(0,np.cos(t*1.24))**11,step=4)
sphere('Phare | optic',None,(198.25,7.255,-31.51),(.451,.39,.46),simple('Lens',0xffbd52,.14,Emission_Color=sRGB(0xffcf7f),Emission_Strength=3.56))
