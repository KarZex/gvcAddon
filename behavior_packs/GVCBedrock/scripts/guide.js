import { world, system, EquipmentSlot, EntityComponentTypes, DamagedByEntityCondition, EntityDamageCause  } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { absVector2, getTeam,DistanceVector3in2dim } from "./usefulFunction"
import { gunGuide } from "./gunguide";
import { vehicleData } from "./vehicle";
import { gunData } from "./guns";
import { attachmentData } from "./attach";
import { gunAttach } from "./gunAttach";

const Teams = [ "red","blue","green","yellow" ];
const worldDimensions = [ `overworld`, `nether`, `the_end` ];
const GUN_TYPES = Object.keys(gunGuide.gun_types);
const V_TYPES = Object.keys(vehicleData.v_types);
//1 day
const CoolTime = 24000;
function gvcv5GetTime() {
    const time = world.getAbsoluteTime();
    let day = Math.floor(time / 24000); // 1日 = 24000ティック
    let hour = Math.floor((time % 24000) / 1000) + 6; // 1時間 = 1000ティック、午前6時開始
    let minute = Math.floor((time % 1000) / 1000 * 60); // 1分 = 60秒

    // 時間が24以上の場合、次の日に繰り上げ
    if (hour >= 24) {
        hour -= 24;
        day += 1;
    }

    // 日、時間、分を2桁に整形
    if (day < 10) { day = `0${day}`; }
    if (hour < 10) { hour = `0${hour}`; }
    if (minute < 10) { minute = `0${minute}`; }

    return `${day}:${hour}:${minute}`;
}
async function tpWithDelay( user, location,dimension, delay){
	user.sendMessage(`you will be teleported in ${delay/20} seconds`);
	user.runCommand(`inputpermission set @s movement disabled`);
	await system.waitTicks(delay);
	user.runCommand(`inputpermission set @s movement enabled`);
	user.teleport(location, { dimension: dimension });
}

function createDesc(translate,lines){
	let itemRawText = []
	for(let i = 0; i < lines; i++){
		itemRawText.push({ translate: `script.gvcv5.${translate}${i}.name` });
		itemRawText.push({ text: `\n\n` });
	}
	return itemRawText;
}

system.afterEvents.scriptEventReceive.subscribe( e => {
	if( e.id == `gvcv5:guide_test` ){
		const  user = e.sourceEntity;
		const form = new ActionFormData();
		form.title(`.image`);
		form.button(`script.gvcv5.guide_test.name`,`textures/ui/phone/ar`);
		form.show(user);
	}
	if( e.id == "gvcv5:phone_guide" && !e.sourceEntity.hasTag(`down`) ){
		const user = e.sourceEntity;
		const team = e.message;
		const phone = user.getComponent("equippable").getEquipmentSlot(EquipmentSlot.Mainhand);
		const form = new ActionFormData();
		form.title(`.debug Home Menu`);
		form.button(`script.gvcv5.guide_gun.name`,`textures/ui/phone/ar`);
		form.button(`script.gvcv5.howToVechile.name`,`textures/ui/phone/t34`);
		form.button(`script.gvcv5.phone_howToTeam.name`,`textures/ui/phone/missing_item`);
		form.button(`script.gvcv5.phone_item.name`,`textures/ui/phone/item`);
		//form.button(`script.gvcv5.phone_buildings.name`,`textures/ui/phone/missing_item`);
		//form.button(`script.gvcv5.phone_buildings.name`,`textures/ui/phone/missing_item`);
		form.show(user).then( r => {
			if (!r.canceled) {
				// Gun
				if( r.selection == 0 ){
					user.runCommand(`scriptevent gvcv5:guide_gun 0`);
				}
				// Vechile
				else if( r.selection == 1 ){
					user.runCommand(`scriptevent gvcv5:guide_vechile 0`);
				}
				// Team
				else if( r.selection == 2 ){
					const form2 = new ActionFormData();
					form2.title(`script.gvcv5.phone_howToTeam.name`);
					form2.body(`script.gvcv5.phone_howToTeamDesc.name`);
					for( let i = 0; i < 5; i++ ){
						form2.button(`script.gvcv5.phone_howToTeam${i+1}.name`);
					}
					form2.button(`script.gvcv5.back.name`);
					form2.show(user).then( r => {
						if( !r.canceled ){
							if( r.selection < 5 ){
								const form3 = new ActionFormData();
								form3.title(`script.gvcv5.phone_howToTeam${r.selection+1}.name`);
								form3.body(`script.gvcv5.phone_howToTeam${r.selection+1}Desc.name`);
								form3.button(`script.gvcv5.back.name`);
								form3.show(user).then( r => {
									if( !r.canceled ){
										user.runCommand(`scriptevent gvcv5:phone_guide`);
									}
								} )

							}
							else{
								user.runCommand(`scriptevent gvcv5:phone_guide`);

							}
						}
					} )
				}
				// item
				else if( r.selection == 3 ){
					user.runCommand(`scriptevent gvcv5:guide_item no`);
				}
			}
		},)
	}
	if( e.id == "gvcv5:guide_gun" && !e.sourceEntity.hasTag(`down`) ){
		const number = e.message;
		if( number == `0` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.guide_gun.name`);
			form.body(`script.gvcv5.guide_gun_desc.name`);
			form.button(`script.gvcv5.how_to_gun.name`);
			form.button(`script.gvcv5.show_guns.name`);
			form.button(`script.gvcv5.show_attachs.name`);
			//form.button(`script.gvcv5.show_gren.name`);
			form.button(`script.gvcv5.show_fight.name`);
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					// Gun
					if( result.selection != 4 ){
						user.runCommand(`scriptevent gvcv5:guide_gun ${result.selection+1}`);
					}
					else{
						user.runCommand(`scriptevent gvcv5:phone_guide`);
					}
				}
			} )
		}
		else if( number == `1` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.how_to_gun.name`);
			form.body({ rawtext: createDesc(`howToGunDesc`,4) });
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					user.runCommand(`scriptevent gvcv5:guide_gun 0`);
				}
			} )
		}
		else if( number == `2` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.show_guns.name`);
			form.button(`script.gvcv5:gun_type.gunguide.name`,`textures/ui/phone/missing_item`);
			for( const gunType of GUN_TYPES ){
				form.button(`script.gvcv5:gun_type.${gunType}.name`,`textures/ui/phone/${gunType}`);
			}
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection == 0 ){
						const form2 = new ActionFormData();
						form2.title(`script.gvcv5:gun_type.gunguide.name`);
						let itemRawText = [];
						itemRawText.push({ translate: `script.gvcv5:gun_spec.damage.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.damage_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.basedps.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.basedps_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.damageIgnoreDef.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.damageIgnoreDef_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.bomb.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.bomb_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.interval.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.interval_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.speed.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.speed_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.recoil.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.recoil_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.slowness.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.slowness_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.maxGunAmmo.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.maxGunAmmo_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.fullauto.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.fullauto_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.reloadTime.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.reloadTime_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.bullet.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.bullet_desc.name` });
						itemRawText.push({ text: `\n\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.damageType.name` });
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:gun_spec.damageType_desc.name` });
						form2.body({ rawtext: itemRawText });
						form2.button(`script.gvcv5.back.name`);
						form2.show(user).then( result => {
							if ( !result.canceled ){
								user.runCommand(`scriptevent gvcv5:guide_gun 2`);
							}
						} )

					}
					else if( result.selection != GUN_TYPES.length+1 ){
						print(`${GUN_TYPES[result.selection-1]}`)
						user.runCommand(`scriptevent gvcv5:guide_show_gun ${GUN_TYPES[result.selection-1]}`);
					}
					else{
						user.runCommand(`scriptevent gvcv5:guide_gun 0`);
					}
				}
			} )
		}
		else if( number == `3` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.show_attachs.name`);
			const Attachmenttypes = attachmentData[`attachTypes`];
			form.body(`script.gvcv5.attachment_desc.name`);
			for( const i of Attachmenttypes ){
				form.button(`script.gvcv5.${i}.name`);
			}
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection != Attachmenttypes.length ){
						const form2 = new ActionFormData();
						const attachmentType = attachmentData[`attachTypes`][result.selection]
						form2.title(`script.gvcv5.${attachmentType}.name`);
						for( let j = 1; j < attachmentData[`${attachmentType}`].length; j++  ){
							form2.button(`item.zex:${attachmentData[`${attachmentType}`][j]}`,`textures/items/attachment/${attachmentData[`${attachmentType}`][j]}`);
						}
						form.button(`script.gvcv5.back.name`);
						form2.show(user).then( result2 => {
							if ( !result2.canceled ){
								if( result2.selection != attachmentData[`${attachmentType}`].length ){
									const form3 = new ActionFormData();
									const attachment = attachmentData[`${attachmentType}`][result2.selection+1]
									form3.title(`item.zex:${attachment}`);
									form3.body(`script.zex:${attachment}.desc`)
									form3.button(`script.gvcv5.back.name`);
									form3.show(user).then( result3 => {
										if ( !result3.canceled ){
											user.runCommand(`scriptevent gvcv5:guide_gun 3`);
										}
									} )

								}
								else{
									user.runCommand(`scriptevent gvcv5:guide_gun 3`);
								}
							}
						} )

					}
					else{
						user.runCommand(`scriptevent gvcv5:guide_gun 0`);
					}
				}
			} )
		}
		else if( number == `4` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.show_fight.name`);
			form.body({ rawtext: createDesc(`battleInfo`,14) });
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					user.runCommand(`scriptevent gvcv5:guide_gun 0`);
				}
			} )
		}
	}
	else if( e.id == "gvcv5:guide_vechile" && !e.sourceEntity.hasTag(`down`) ){
		const number = e.message;
		if( number == `0` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.guide_vechile.name`);
			form.body(`script.gvcv5.guide_vechile_desc.name`);
			form.button(`script.gvcv5.how_to_vechile.name`);
			form.button(`script.gvcv5.show_vechile.name`);
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection != 5 ){
						user.runCommand(`scriptevent gvcv5:guide_vechile ${result.selection+1}`);
					}
					else{
						user.runCommand(`scriptevent gvcv5:phone_guide`);
					}
				}
			} )
		}
		else if( number == `1` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.how_to_vechile.name`);
			const howTVtx = [ `howToVechileDesc`,`howToAirDesc`,`howToHeliDesc`,`howToShipDesc` ];
			
			form.button(`script.gvcv5:vehicle_type.common.name`);
			form.button(`script.gvcv5:vehicle_type.heri.name`);
			form.button(`script.gvcv5:vehicle_type.air.name`);
			form.button(`script.gvcv5:vehicle_type.ship.name`);

			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection != 4 ){
						const form2 = new ActionFormData();
						form2.title(`script.gvcv5.how_to_gun.name`);
						form2.body({ rawtext: createDesc(`${howTVtx[result.selection]}`,6) });
						form2.button(`script.gvcv5.back.name`);
						form2.show(user).then( result => {
							if ( !result.canceled ){
								user.runCommand(`scriptevent gvcv5:guide_vechile 1`);
							}
						} )
					}
					else{
						user.runCommand(`scriptevent gvcv5:guide_vechile 0`);
					}
				}
			} )
		}
		else if( number == `2` ){
			const user = e.sourceEntity;
			const form = new ActionFormData();
			form.title(`script.gvcv5.show_vechile.name`);
			for( const vType of V_TYPES ){
				form.button(`script.gvcv5:vehicle_type.${vType}.name`);
			}
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection != V_TYPES.length ){
						//print(`${V_TYPES[result.selection]}`)
						user.runCommand(`scriptevent gvcv5:guide_show_v ${V_TYPES[result.selection]}`);
					}
					else{
						user.runCommand(`scriptevent gvcv5:guide_vechile 0`);
					}
				}
			} )
		}
	}
	else if( e.id == "gvcv5:guide_show_v" && !e.sourceEntity.hasTag(`down`) ){
		const message = e.message;
		const user = e.sourceEntity;
		if( message in vehicleData["v_types"] ){
			const form = new ActionFormData();
			form.title(`script.gvcv5.guide_show_gun.name`);
			const target_vs = vehicleData["v_types"][`${message}`];
			for( const v of target_vs ){
				let itemRawText = [];
				//print(`${gun[`name`]}`)
				itemRawText.push({ translate: `entity.vehicle:${v[`name`]}.name` });
				itemRawText.push({ text: `\n` });	
				itemRawText.push({ translate: `script.gvcv5:rarelity.name` });
				itemRawText.push({ translate: `script.gvcv5:rarelity_${v[`rarelity`]}.name` });
				form.button({ rawtext: itemRawText },`textures/items/vehicle/${v[`name`]}`);
			}
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection != target_vs.length ){
						user.runCommand(`scriptevent gvcv5:guide_show_v ${target_vs[result.selection][`name`]}`);
					}
					else{
						user.runCommand(`scriptevent gvcv5:guide_vechile 2`);
					}
				}
			} )

		}
		else if( message in vehicleData ){
			const form = new ActionFormData();
			const v = message;
			form.title(`entity.vehicle:${v}.name`);
			const vData = vehicleData[`${v}`];
			let itemRawText = [];
			itemRawText.push({ translate: `script.gvcv5:v_spec.desc.name` });
			itemRawText.push({ translate: `script.gvcv5:v_spec.${v}_desc.name` });
			itemRawText.push({ text: `\n` });
			//v_subtype
			itemRawText.push({ translate: `script.gvcv5:v_spec.v_subtype.name` });
			itemRawText.push({ translate: `script.gvcv5:vehicle_subtype.${vData[`v_subtype`]}.name` });
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:rarelity.name` });
			itemRawText.push({ translate: `script.gvcv5:rarelity_${vData[`v_rare`]}.name` });
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:v_spec.v_health.name` });
			itemRawText.push({ text: `${vData[`health`]}` });
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:v_spec.v_speed.name` });
			itemRawText.push({ text: `${vData[`speed`] * 20} (m/s)` });
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:v_spec.member.name` });
			itemRawText.push({ text: `${vData[`member`]}` });
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:v_spec.v_antibullet.name` });
			itemRawText.push({ text: `${vData[`v_antibullet`]}` });
			itemRawText.push({ text: `\n` });
			for( let i = 1; i < 5; i++ ){
				itemRawText.push({ translate: `script.gvcv5:v_spec.v_weapon${i}.name` });
				itemRawText.push({ translate: `gvcv5.${vData[`Weapon${i}`]}.name` });
				itemRawText.push({ text: `§r\n` });
				if( vData[`Weapon${i}`] != `` ){
					if( vData[`Weapon${i}`] == `tankg` ){
						itemRawText.push({ translate: `script.gvcv5:v_spec.v_weapon_desc.name` });
						itemRawText.push({ translate: `script.gvcv5:v_spec.tankg.name`});
					}
					else if( vData[`Weapon${i}`] == `flare` ){
						itemRawText.push({ translate: `script.gvcv5:v_spec.v_weapon_desc.name` });
						itemRawText.push({ translate: `script.gvcv5:v_spec.flare.name`});
					}
					else{
						itemRawText.push({ translate: `script.gvcv5:v_spec.v_weapon_strench.name` });
						itemRawText.push({ text: `${gunData[`${vData[`Weapon${i}`]}`][`damage`]}, `});
						itemRawText.push({ translate: `script.gvcv5:v_spec.v_weapon_rate.name` });
						itemRawText.push({ text: `${vData[`Weapon${i}_cool`]}, `});
						itemRawText.push({ translate: `script.gvcv5:v_spec.v_weapon_ammo.name` });
						itemRawText.push({ text: `${vData[`Weapon${i}_ammo`]},§r `});
						itemRawText.push({ text: `\n` });
						itemRawText.push({ translate: `script.gvcv5:v_spec.v_weapon_desc.name` });
						itemRawText.push({ translate: `script.gvcv5:${vData[`Weapon${i}`]}_desc.name` });
						//script.gvcv5:vmg_desc.name
					}
				}
				itemRawText.push({ text: `§8\n` });
			}
			if( vData[`stalth`] < 1 ){
				itemRawText.push({ translate: `script.gvcv5:v_spec.stalth.name` });
				itemRawText.push({ text: `${vData[`stalth`]}` });
				itemRawText.push({ text: `\n` });
			}


			itemRawText.push({ text: `\n\n` });
			form.body({ rawtext: itemRawText });
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					user.runCommand(`scriptevent gvcv5:guide_vechile 2`);
				}
			} )

		}
	}
	else if( e.id == "gvcv5:guide_show_gun" && !e.sourceEntity.hasTag(`down`) ){
		const message = e.message;
		const user = e.sourceEntity;
		if( message in gunGuide["gun_types"] ){
			const form = new ActionFormData();
			form.title(`script.gvcv5.guide_show_gun.name`);
			form.body(`script.gvcv5:gun_type.${message}_desc.name`)
			const target_guns = gunGuide["gun_types"][`${message}`];
			for( const gun of target_guns ){
				let itemRawText = [];
				//print(`${gun[`name`]}`)
				itemRawText.push({ translate: `item.gun:${gun[`name`]}` });
				itemRawText.push({ text: `\n` });	
				itemRawText.push({ translate: `script.gvcv5:rarelity.name` });
				itemRawText.push({ translate: `script.gvcv5:rarelity_${gun[`rarelity`]}.name` });
				form.button({ rawtext: itemRawText },`textures/items/gun/${gun[`name`]}`);
			}
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection != target_guns.length ){
						user.runCommand(`scriptevent gvcv5:guide_show_gun ${target_guns[result.selection][`name`]}`);
					}
					else{
						user.runCommand(`scriptevent gvcv5:guide_gun 2`);
					}
				}
			} )

		}
		else if( message in gunGuide ){
			const form = new ActionFormData();
			const gun = message;
			form.title(`item.gun:${gun}`);
			const gunData = gunGuide[`${gun}`]
			let itemRawText = [];
			itemRawText.push({ translate: `script.gvcv5:gun_spec.desc.name` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.${gun}_desc.name` });
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:rarelity.name` });
			itemRawText.push({ translate: `script.gvcv5:rarelity_${gunData[`rarelity`]}.name` });
			itemRawText.push({ text: `\n` });
			itemRawText.push( { translate:`script.gvcv5:gun_spec.power.name` } );
			itemRawText.push({ text: `\n\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.damage.name` });
			if( gunData[`shotgun`] > 1 ){
				itemRawText.push({ text: `${gunData[`damage`]} x ${gunData[`shotgun`]}\n` });
			}
			else{
				itemRawText.push({ text: `${gunData[`damage`]}\n` });
			}
			itemRawText.push({ translate: `script.gvcv5:gun_spec.basedps.name` });
			itemRawText.push({ text: `${(20 / (gunData[`interval`] + 1)) * gunData[`damage`] * gunData[`shotgun`]}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.damageIgnoreDef.name` });
			itemRawText.push({ text: `${gunData[`damageIgnoreDef`]}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.bomb.name` });
			itemRawText.push({ text: `${gunData[`bomb`]}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.interval.name` });
			itemRawText.push({ text: `${gunData[`interval`]+1}\n` });
			itemRawText.push({ text: `\n\n` });
			
			itemRawText.push( { translate:`script.gvcv5:gun_spec.use.name` } );
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.speed.name` });
			itemRawText.push({ text: `${Math.floor(100*gunData[`speed`])/100}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.recoil.name` });
			itemRawText.push({ text: `${Math.floor(100*gunData[`recoil`])/100}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.slowness.name` });
			itemRawText.push({ text: `${gunData[`slowness`]}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.maxGunAmmo.name` });
			itemRawText.push({ text: `${gunData[`maxGunAmmo`]}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.fullauto.name` });
			itemRawText.push({ text: `${Boolean(gunData[`fullauto`] == 1)}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.reloadTime.name` });
			itemRawText.push({ text: `${gunData[`reloadTime`]}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.bullet.name` });
			itemRawText.push({ translate: `item.${gunData[`bullet`]}` });
			itemRawText.push({ text: `\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.damageType.name` });
			itemRawText.push({ text: `${Boolean(gunData[`damageType`])}\n` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.get.name` });
			itemRawText.push({ translate: `script.gvcv5:gun_spec.${gun}_get.name` });
			form.body({ rawtext: itemRawText });
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					user.runCommand(`scriptevent gvcv5:guide_gun 2`);
				}
			} )

		}
	}
	else if( e.id == "gvcv5:guide_item" && !e.sourceEntity.hasTag(`down`) ){
		const message = e.message;
		const user = e.sourceEntity;
		const targetItems = [
			`zex:aidkit`,
			`zex:aidkit2`,
			`zex:bossflag`,
			`gun:camera`,
			`zex:commandradio`,
			`zex:km`,
			`zex:mtype`,
			`zex:ps`,
			`zex:rep`,
			`zex:selfkit`,
			`zex:sp`,
			`zex:stars`,
			`gun:mgg`,
			`gun:tank`,
			`zex:icerod`,
			`gvcv5:fragment`,
			`gvcv5:impact`,
			`gvcv5:flame`,
			`gvcv5:smoke`,
			`gvcv5:frostcharge`
		];
		const targetItemsTex = [
			`textures/items/aidkit`,// `zex:aidkit`,
			`textures/items/aidkit2`,// `zex:aidkit2`,
			`textures/items/bossflag`,// `zex:bossflag`,
			`textures/items/camera`,// `gun:camera`,
			`textures/items/commandradio`,// `zex:commandradio`,
			`textures/items/km`,// `zex:km`,
			`textures/items/mtype`,// `zex:mtype`,
			`textures/items/ps`,// `zex:ps`,
			`textures/items/rep`,// `zex:rep`,
			`textures/items/selfkit`,// `zex:selfkit`,
			`textures/items/sp`,// `zex:sp`,
			`textures/items/stars`,// `zex:stars`,
			`textures/items/mgg`,// `gun:mgg`,
			`textures/items/tank`,// `gun:tank`,
			`textures/items/icerod`,// `zex:icerod`,
			`textures/items/fragment`,// `gvcv5:fragment`,
			`textures/items/impact`,// `gvcv5:impact`,
			`textures/items/flame`,// `gvcv5:flame`,
			`textures/items/smoke`,// `gvcv5:smoke`,
			`textures/items/frostcharge`// `gvcv5:frostcharge`
		];

		if( targetItems.includes(message) ){
			const form = new ActionFormData();
			form.title(`item.${message}`);
			form.body(`script.gvcv5.${message}_desc.name`);
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					user.runCommand(`scriptevent gvcv5:guide_item 0`);
				}
			} )

		}
		else{
			const form = new ActionFormData();
			form.title(`script.gvcv5.phone_item.name`);
			for( let i = 0; i < targetItems.length; i++ ){
				form.button(`item.${targetItems[i]}`,targetItemsTex[i]);
			}
			form.button(`script.gvcv5.back.name`);
			form.show(user).then( result => {
				if ( !result.canceled ){
					if( result.selection != targetItems.length ){
						print(`${targetItems[result.selection]},${Boolean(targetItems.includes(message))}`)
						user.runCommand(`scriptevent gvcv5:guide_item ${targetItems[result.selection]}`);
					}
					else{
						user.runCommand(`scriptevent gvcv5:phone_guide`);
					}
				}
			} )

		}
	}
},)